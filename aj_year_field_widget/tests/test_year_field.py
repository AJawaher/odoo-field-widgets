from odoo.tests import HttpCase, tagged


@tagged("post_install", "-at_install")
class TestYearField(HttpCase):
    def test_js_unit_tests(self):
        """Run the widget's Hoot tests (static/tests) in a real browser."""
        self.browser_js(
            "/web/tests?headless&loglevel=2&preset=desktop&timeout=15000&filter=aj_year_field",
            "",
            "",
            login="admin",
            timeout=300,
            success_signal="[HOOT] Test suite succeeded",
            error_checker=lambda message: "[HOOT]" not in message,
        )
