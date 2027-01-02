import { Component, useRef, useState } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { usePopover } from "@web/core/popover/popover_hook";
import { standardFieldProps } from "@web/views/fields/standard_field_props";

const { DateTime } = luxon;

const PAGE_SIZE = 12;

export class YearPickerPopover extends Component {
    static template = "aj_year_field_widget.YearPickerPopover";
    static props = {
        value: { type: [Number, { value: null }], optional: true },
        minYear: Number,
        maxYear: Number,
        pageSize: Number,
        onSelect: Function,
        close: Function,
    };

    setup() {
        const anchor = this.props.value ?? new Date().getFullYear();
        const clampedAnchor = Math.min(
            this.props.maxYear,
            Math.max(this.props.minYear, anchor),
        );
        this.state = useState({
            pageStart: this._pageStartFor(clampedAnchor),
        });
    }

    _pageStartFor(year) {
        const size = this.props.pageSize;
        const offset = year - this.props.minYear;
        return this.props.minYear + Math.floor(offset / size) * size;
    }

    get pageYears() {
        const start = this.state.pageStart;
        const end = Math.min(start + this.props.pageSize - 1, this.props.maxYear);
        const result = [];
        for (let y = start; y <= end; y++) {
            result.push(y);
        }
        return result;
    }

    get pageLabel() {
        const years = this.pageYears;
        return years.length ? `${years[0]} - ${years[years.length - 1]}` : "";
    }

    get canGoPrev() {
        return this.state.pageStart > this.props.minYear;
    }

    get canGoNext() {
        return this.state.pageStart + this.props.pageSize <= this.props.maxYear;
    }

    isSelected(year) {
        return year === this.props.value;
    }

    isToday(year) {
        return year === new Date().getFullYear();
    }

    onPrev() {
        if (this.canGoPrev) {
            this.state.pageStart = Math.max(
                this.props.minYear,
                this.state.pageStart - this.props.pageSize,
            );
        }
    }

    onNext() {
        if (this.canGoNext) {
            this.state.pageStart += this.props.pageSize;
        }
    }

    onSelect(year) {
        this.props.onSelect(year);
        this.props.close();
    }
}

export class YearField extends Component {
    static template = "aj_year_field_widget.YearField";
    static props = {
        ...standardFieldProps,
        minYear: { type: Number, optional: true },
        maxYear: { type: Number, optional: true },
        pageSize: { type: Number, optional: true },
        placeholder: { type: String, optional: true },
    };
    static defaultProps = {
        pageSize: PAGE_SIZE,
        placeholder: "",
    };

    setup() {
        this.fieldType = this.props.record.fields[this.props.name].type;
        this.rootRef = useRef("root");
        this.popover = usePopover(YearPickerPopover, {
            position: "bottom-start",
        });
    }

    get minYear() {
        return Math.min(this.props.minYear, this.props.maxYear);
    }

    get maxYear() {
        return Math.max(this.props.minYear, this.props.maxYear);
    }

    get value() {
        const raw = this.props.record.data[this.props.name];
        if (raw === false || raw === null || raw === undefined || raw === "") {
            return null;
        }
        switch (this.fieldType) {
            case "date":
                return raw.year;
            case "char":
                return parseInt(raw, 10) || null;
            case "integer":
            default:
                // An empty integer field is loaded as 0: there is no year 0, so show it as empty.
                return raw || null;
        }
    }

    get displayString() {
        const v = this.value;
        return v === null ? "" : String(v);
    }

    openPicker() {
        if (this.props.readonly || this.popover.isOpen) {
            return;
        }
        this.popover.open(this.rootRef.el, {
            value: this.value,
            minYear: this.minYear,
            maxYear: this.maxYear,
            pageSize: this.props.pageSize,
            onSelect: (year) => this.writeYear(year),
        });
    }

    onPickerButtonClick() {
        if (this.popover.isOpen) {
            this.popover.close();
        } else {
            this.openPicker();
        }
    }

    onInputFocus() {
        this.openPicker();
    }

    onInputChange(ev) {
        const text = ev.target.value.trim();
        if (!text) {
            this.props.record.update({ [this.props.name]: false });
            return;
        }
        const year = parseInt(text, 10);
        if (Number.isNaN(year)) {
            ev.target.value = this.displayString;
            return;
        }
        const clamped = Math.min(this.maxYear, Math.max(this.minYear, year));
        this.writeYear(clamped);
    }

    onInputKeydown(ev) {
        if (ev.key === "Enter") {
            ev.target.blur();
        }
    }

    writeYear(year) {
        switch (this.fieldType) {
            case "date":
                this.props.record.update({
                    [this.props.name]: DateTime.local(year, 1, 1),
                });
                break;
            case "char":
                this.props.record.update({ [this.props.name]: String(year) });
                break;
            case "integer":
            default:
                this.props.record.update({ [this.props.name]: year });
                break;
        }
    }
}

export const yearField = {
    component: YearField,
    displayName: _t("Year"),
    supportedTypes: ["integer", "date", "char"],
    supportedOptions: [
        {
            label: _t("Minimum year"),
            name: "min_year",
            type: "number",
        },
        {
            label: _t("Maximum year"),
            name: "max_year",
            type: "number",
        },
        {
            label: _t("Years per page"),
            name: "page_size",
            type: "number",
        },
    ],
    extractProps: ({ options, placeholder }) => {
        const currentYear = new Date().getFullYear();
        return {
            minYear: options.min_year != null ? Number(options.min_year) : 1900,
            maxYear: options.max_year != null ? Number(options.max_year) : currentYear + 10,
            pageSize: options.page_size ? Number(options.page_size) : PAGE_SIZE,
            placeholder: placeholder || "",
        };
    },
    isEmpty: (record, fieldName) => {
        const v = record.data[fieldName];
        return v === false || v === null || v === undefined || v === "" || v === 0;
    },
};

registry.category("fields").add("year", yearField);
