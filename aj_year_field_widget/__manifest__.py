{
    "name": "Year Field Widget",
    "version": "19.0.1.0.0",
    "summary": "Year picker widget (popover with year grid) for Integer, Date and Char fields.",
    "description": """
Adds a ``year`` widget that shows the selected year inline and opens a popover
with a paginated year grid (previous/next arrows) on click. Works on Integer,
Date or Char fields. Range and page size are configurable per view via the
``min_year``, ``max_year`` and ``page_size`` options. Defaults are
1900 → current_year + 10, 12 years per page.

Examples:

    <field name="manufacture_year" widget="year"/>
    <field name="hire_date" widget="year" options="{'min_year': 1980}"/>
    <field name="academic_year" widget="year"
           options="{'min_year': 2000, 'max_year': 2030}"/>
""",
    "author": "Jawaher Amara",
    "category": "Tools",
    "website": "https://github.com/AJawaher/odoo-field-widgets",
    "license": "LGPL-3",
    "images": ["static/description/banner.png"],
    "depends": ["web"],
    "assets": {
        "web.assets_backend": [
            "aj_year_field_widget/static/src/**/*",
        ],
        "web.assets_unit_tests": [
            "aj_year_field_widget/static/tests/**/*",
        ],
    },
    "installable": True,
    "application": False,
}
