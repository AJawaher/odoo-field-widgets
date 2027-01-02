import { describe, expect, test } from "@odoo/hoot";
import { animationFrame, mockDate } from "@odoo/hoot-mock";
import {
    clickSave,
    contains,
    defineModels,
    fields,
    models,
    mountView,
    onRpc,
} from "@web/../tests/web_test_helpers";

describe.current.tags("desktop");

class Vehicle extends models.Model {
    _name = "vehicle";

    built = fields.Integer();
    bought = fields.Date();
    season = fields.Char();

    _records = [
        { id: 1, built: 2015, bought: "2018-06-15", season: "2020" },
        { id: 2, built: false, bought: false, season: false },
    ];
}

defineModels([Vehicle]);

const form = (field, options = "{}", attrs = "") => ({
    type: "form",
    resModel: "vehicle",
    resId: 1,
    arch: `<form><field name="${field}" widget="year" options="${options}" ${attrs}/></form>`,
});

describe("aj_year_field", () => {
    test("shows the year of integer, date and char fields", async () => {
        await mountView({
            ...form("built"),
            arch: `<form>
                <field name="built" widget="year"/>
                <field name="bought" widget="year"/>
                <field name="season" widget="year"/>
            </form>`,
        });
        expect(".o_field_widget[name=built] input").toHaveValue("2015");
        expect(".o_field_widget[name=bought] input").toHaveValue("2018");
        expect(".o_field_widget[name=season] input").toHaveValue("2020");
    });

    test("an empty integer field shows nothing, not 0", async () => {
        // The web client loads an empty integer as 0; there is no year 0.
        await mountView({ ...form("built"), resId: 2 });
        expect(".o_field_widget[name=built] input").toHaveValue("");
    });

    test("readonly shows text, without input or button", async () => {
        await mountView(form("built", "{}", 'readonly="1"'));
        expect(".o_field_widget[name=built] span").toHaveText("2015");
        expect(".o_field_widget[name=built] input").toHaveCount(0);
    });

    test("picking a year in a date field saves January 1st", async () => {
        onRpc("vehicle", "web_save", ({ args }) => {
            expect.step(args[1].bought);
        });
        await mountView(form("bought", "{'min_year': 2010, 'max_year': 2030}"));
        await contains(".o_field_year_picker_btn").click();
        expect(".o_year_picker .o_selected").toHaveText("2018");
        await contains(".o_year_picker .o_date_item_cell:contains(2012)").click();
        await animationFrame();
        expect(".o_year_picker").toHaveCount(0);
        await clickSave();
        expect.verifySteps(["2012-01-01"]);
    });

    test("pages stop at the configured range", async () => {
        await mountView(
            form("built", "{'min_year': 2010, 'max_year': 2024, 'page_size': 10}")
        );
        await contains(".o_field_year_picker_btn").click();
        expect(".o_year_picker .o_header_part").toHaveText("2010 - 2019");
        expect(".o_year_picker .o_previous").not.toBeEnabled();
        await contains(".o_year_picker .o_next").click();
        expect(".o_year_picker .o_header_part").toHaveText("2020 - 2024");
        expect(".o_year_picker .o_date_item_cell").toHaveCount(5);
        expect(".o_year_picker .o_next").not.toBeEnabled();
    });

    test("typed years are clamped, invalid input is ignored", async () => {
        await mountView(form("season", "{'min_year': 2000, 'max_year': 2030}"));
        await contains(".o_field_widget[name=season] input").edit("1850");
        expect(".o_field_widget[name=season] input").toHaveValue("2000");
        await contains(".o_field_widget[name=season] input").edit("abc");
        expect(".o_field_widget[name=season] input").toHaveValue("2000");
    });

    test("the default range ends ten years from now", async () => {
        mockDate("2027-03-10 12:00:00");
        await mountView(form("built"));
        await contains(".o_field_widget[name=built] input").edit("2100");
        expect(".o_field_widget[name=built] input").toHaveValue("2037");
    });
});
