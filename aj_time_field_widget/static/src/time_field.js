import { Component, useRef, useState } from "@odoo/owl";
import { _t } from "@web/core/l10n/translation";
import { registry } from "@web/core/registry";
import { usePopover } from "@web/core/popover/popover_hook";
import { parseFloatTime } from "@web/views/fields/parsers";
import { standardFieldProps } from "@web/views/fields/standard_field_props";

const pad = (n) => String(n).padStart(2, "0");

function parseTimeString(str) {
    if (typeof str !== "string" || !str) {
        return null;
    }
    const parts = str.split(":").map((p) => parseInt(p, 10));
    if (parts.some(Number.isNaN)) {
        return null;
    }
    return {
        hour: parts[0] || 0,
        minute: parts[1] || 0,
        second: parts[2] || 0,
    };
}

function floatToParts(value) {
    const totalSeconds = Math.round(value * 3600);
    const hour = Math.floor(totalSeconds / 3600);
    const minute = Math.floor((totalSeconds % 3600) / 60);
    const second = totalSeconds % 60;
    return { hour, minute, second };
}

const CENTER = 50;
const OUTER_RADIUS = 40;
const INNER_RADIUS = 25;

function polar(radius, fraction) {
    // fraction in [0, 1), 0 == top, going clockwise
    const angle = fraction * 2 * Math.PI - Math.PI / 2;
    return {
        x: CENTER + radius * Math.cos(angle),
        y: CENTER + radius * Math.sin(angle),
    };
}

export class ClockPickerPopover extends Component {
    static template = "aj_time_field_widget.ClockPickerPopover";
    static props = {
        hour: Number,
        minute: Number,
        second: Number,
        showSeconds: Boolean,
        onChange: Function,
        close: Function,
    };

    setup() {
        this.state = useState({
            mode: "hours",
            hour: this.props.hour,
            minute: this.props.minute,
        });
    }

    get hourPositions() {
        // Outer ring: 12 at top, then 1, 2, ..., 11 clockwise (standard clock face).
        // Inner ring (24h): 00 at top, then 13, 14, ..., 23 clockwise.
        const positions = [];
        for (let i = 0; i < 12; i++) {
            const fraction = i / 12;
            const outer = polar(OUTER_RADIUS, fraction);
            const inner = polar(INNER_RADIUS, fraction);
            positions.push({ hour: i === 0 ? 12 : i, ring: "outer", ...outer });
            positions.push({ hour: i === 0 ? 0 : i + 12, ring: "inner", ...inner });
        }
        return positions;
    }

    get minuteMajors() {
        const positions = [];
        for (let m = 0; m < 60; m += 5) {
            positions.push({ minute: m, ...polar(OUTER_RADIUS, m / 60) });
        }
        return positions;
    }

    get minuteTicks() {
        const positions = [];
        for (let m = 0; m < 60; m++) {
            if (m % 5 === 0) {
                continue;
            }
            positions.push({ minute: m, ...polar(OUTER_RADIUS, m / 60) });
        }
        return positions;
    }

    onFaceClick(ev) {
        if (this.state.mode !== "minutes") {
            return;
        }
        const svg = ev.currentTarget.ownerSVGElement || ev.currentTarget;
        const pt = svg.createSVGPoint();
        pt.x = ev.clientX;
        pt.y = ev.clientY;
        const ctm = svg.getScreenCTM();
        if (!ctm) {
            return;
        }
        const local = pt.matrixTransform(ctm.inverse());
        const dx = local.x - CENTER;
        const dy = local.y - CENTER;
        if (dx === 0 && dy === 0) {
            return;
        }
        let angle = Math.atan2(dy, dx) + Math.PI / 2;
        if (angle < 0) {
            angle += 2 * Math.PI;
        }
        const minute = Math.round((angle / (2 * Math.PI)) * 60) % 60;
        this.selectMinute(minute);
    }

    get hand() {
        // Hand stops just before the cell so the digit stays readable.
        const inset = 7;
        if (this.state.mode === "hours") {
            const h = this.state.hour;
            let radius;
            let fraction;
            if (h === 0) {
                radius = INNER_RADIUS;
                fraction = 0;
            } else if (h === 12) {
                radius = OUTER_RADIUS;
                fraction = 0;
            } else if (h < 12) {
                radius = OUTER_RADIUS;
                fraction = h / 12;
            } else {
                radius = INNER_RADIUS;
                fraction = (h - 12) / 12;
            }
            return polar(radius - inset, fraction);
        }
        return polar(OUTER_RADIUS - inset, this.state.minute / 60);
    }

    get header() {
        return {
            hour: pad(this.state.hour),
            minute: pad(this.state.minute),
            second: pad(this.props.showSeconds ? this.props.second : 0),
        };
    }

    setMode(mode) {
        this.state.mode = mode;
    }

    selectHour(h) {
        this.state.hour = h;
        this.state.mode = "minutes";
    }

    selectMinute(m) {
        this.state.minute = m;
        this.props.onChange({
            hour: this.state.hour,
            minute: m,
            second: this.props.showSeconds ? this.props.second : 0,
        });
        this.props.close();
    }
}

export class TimeField extends Component {
    static template = "aj_time_field_widget.TimeField";
    static props = {
        ...standardFieldProps,
        showSeconds: { type: Boolean, optional: true },
        placeholder: { type: String, optional: true },
    };
    static defaultProps = {
        showSeconds: false,
        placeholder: "",
    };

    setup() {
        this.fieldType = this.props.record.fields[this.props.name].type;
        this.rootRef = useRef("root");
        this.popover = usePopover(ClockPickerPopover, { position: "bottom-start" });
    }

    get parts() {
        const raw = this.props.record.data[this.props.name];
        if (raw === false || raw === null || raw === undefined || raw === "") {
            return null;
        }
        if (this.fieldType === "float") {
            return floatToParts(raw);
        }
        return parseTimeString(raw);
    }

    get displayString() {
        const parts = this.parts;
        if (!parts) {
            return "";
        }
        const base = `${pad(parts.hour)}:${pad(parts.minute)}`;
        return this.props.showSeconds ? `${base}:${pad(parts.second)}` : base;
    }

    openPicker() {
        if (this.props.readonly || this.popover.isOpen) {
            return;
        }
        const parts = this.parts ?? { hour: 0, minute: 0, second: 0 };
        this.popover.open(this.rootRef.el, {
            hour: parts.hour,
            minute: parts.minute,
            second: parts.second,
            showSeconds: this.props.showSeconds,
            onChange: (next) => this.writeTime(next),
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
        const parsed = parseTimeString(text);
        if (!parsed) {
            ev.target.value = this.displayString;
            return;
        }
        parsed.hour = Math.min(23, Math.max(0, parsed.hour));
        parsed.minute = Math.min(59, Math.max(0, parsed.minute));
        parsed.second = Math.min(59, Math.max(0, parsed.second));
        this.writeTime(parsed);
    }

    onInputKeydown(ev) {
        if (ev.key === "Enter") {
            ev.target.blur();
        }
    }

    writeTime({ hour, minute, second }) {
        const asString = this.props.showSeconds
            ? `${pad(hour)}:${pad(minute)}:${pad(second)}`
            : `${pad(hour)}:${pad(minute)}`;
        if (this.fieldType === "float") {
            this.props.record.update({ [this.props.name]: parseFloatTime(asString) });
        } else {
            this.props.record.update({ [this.props.name]: asString });
        }
    }
}

export const timeField = {
    component: TimeField,
    displayName: _t("Time"),
    supportedTypes: ["char", "float"],
    supportedOptions: [
        {
            label: _t("Show seconds"),
            name: "show_seconds",
            type: "boolean",
        },
    ],
    extractProps: ({ options, placeholder }) => ({
        showSeconds: !!options.show_seconds,
        placeholder: placeholder || "",
    }),
    isEmpty: (record, fieldName) => {
        const v = record.data[fieldName];
        return v === false || v === null || v === undefined || v === "";
    },
};

registry.category("fields").add("time", timeField);
