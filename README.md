# Odoo Field Widgets

[![CI](https://github.com/AJawaher/odoo-field-widgets/actions/workflows/ci.yml/badge.svg)](https://github.com/AJawaher/odoo-field-widgets/actions/workflows/ci.yml)

Two lightweight Odoo 19 field widgets, both LGPL-3.

| Module | Summary |
| --- | --- |
| [`aj_time_field_widget`](./aj_time_field_widget) | Analog clock-face time picker for Char and Float fields. |
| [`aj_year_field_widget`](./aj_year_field_widget) | Year picker with a paginated year grid for Integer, Date and Char fields. |

See each module's own `README.md` for options and usage examples.

## Installation

Clone this repository into your Odoo `addons_path`, then install either
module from the Apps menu.

```bash
git clone https://github.com/AJawaher/odoo-field-widgets.git
```

## Tests

13 browser tests (Hoot), 7 for the time widget and 6 for the year widget, run in GitHub Actions on every push:

```bash
odoo-bin -d test -i aj_time_field_widget,aj_year_field_widget \
    --test-tags /aj_time_field_widget,/aj_year_field_widget --stop-after-init
```

## Translations

French and Arabic.

## Maintainer

Maintained by Jawaher Amara ([github.com/AJawaher](https://github.com/AJawaher)).
