import { describe, expect, test } from "@odoo/hoot";
import { queryAllTexts } from "@odoo/hoot-dom";
import { animationFrame } from "@odoo/hoot-mock";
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

class Shift extends models.Model {
    _name = "shift";

    start = fields.Char();
    duration = fields.Float();

    _records = [
        { id: 1, start: "14:30:15", duration: 9.5 },
        { id: 2, start: false, duration: 0 },
    ];
}

defineModels([Shift]);

const form = (field, options = "{}", attrs = "") => ({
    type: "form",
    resModel: "shift",
    resId: 1,
    arch: `<form><field name="${field}" widget="time" options="${options}" ${attrs}/></form>`,
});

describe("aj_time_field", () => {
    test("shows a char value without seconds by default", async () => {
        await mountView(form("start"));
        expect(".o_field_widget[name=start] input").toHaveValue("14:30");
    });

    test("show_seconds displays the seconds", async () => {
        await mountView(form("start", "{'show_seconds': True}"));
        expect(".o_field_widget[name=start] input").toHaveValue("14:30:15");
    });

    test("shows a float as HH:MM", async () => {
        await mountView(form("duration"));
        expect(".o_field_widget[name=duration] input").toHaveValue("09:30");
    });

    test("readonly shows text, without input or button", async () => {
        await mountView(form("start", "{}", 'readonly="1"'));
        expect(".o_field_widget[name=start] span").toHaveText("14:30");
        expect(".o_field_widget[name=start] input").toHaveCount(0);
        expect(".o_field_time_picker_btn").toHaveCount(0);
    });

    test("typing in a float field saves the decimal hours", async () => {
        onRpc("shift", "web_save", ({ args }) => {
            expect.step(args[1].duration);
        });
        await mountView(form("duration"));
        await contains(".o_field_widget[name=duration] input").edit("14:45");
        await clickSave();
        expect.verifySteps([14.75]);
    });

    test("out-of-range input is clamped, invalid input is ignored", async () => {
        await mountView(form("start"));
        await contains(".o_field_widget[name=start] input").edit("30:99");
        expect(".o_field_widget[name=start] input").toHaveValue("23:59");
        await contains(".o_field_widget[name=start] input").edit("abc");
        expect(".o_field_widget[name=start] input").toHaveValue("23:59");
    });

    test("picking an hour then a minute on the clock", async () => {
        onRpc("shift", "web_save", ({ args }) => {
            expect.step(args[1].start);
        });
        await mountView(form("start"));
        await contains(".o_field_time_picker_btn").click();
        expect(".o_clock_picker").toHaveCount(1);
        expect(queryAllTexts(".o_clock_label")).toHaveLength(24);

        // Cells alternate outer / inner ring: 12, 00, 01, 13, 02, 14...
        await contains(".o_clock_cell:eq(5)").click();
        expect(".o_clock_header_part:eq(0)").toHaveText("14");
        expect(queryAllTexts(".o_clock_label")).toHaveLength(12);

        await contains(".o_clock_cell:eq(4)").click();
        await animationFrame();
        expect(".o_clock_picker").toHaveCount(0);
        expect(".o_field_widget[name=start] input").toHaveValue("14:20");
        await clickSave();
        expect.verifySteps(["14:20"]);
    });
});
