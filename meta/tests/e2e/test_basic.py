import re
import pytest
from playwright.sync_api import Page, expect


def test_homepage_has_correct_title(page: Page):
    """
    Test that the index page loads and has the correct title.
    """
    page.goto("http://localhost:8000/index.html")

    # Expect a title "to contain" a substring.
    expect(page).to_have_title(re.compile("éducation numérique", re.IGNORECASE))


@pytest.mark.parametrize(
    "path,expected_title",
    [
        ("indexC1.html", r"Éducation numérique.*Cycle 1"),
        ("mentions-legales.html", r"Mentions légales"),
        ("confidentialite.html", r"Politique de confidentialité"),
        ("cgu.html", r"Conditions générales d'utilisation"),
        ("merci.html", r"Remerciements"),
    ],
)
def test_portal_and_legal_pages_load_cleanly(page: Page, path: str, expected_title: str):
    """
    Verify HTTP 200, expected title, visible main content, and zero console/page errors.
    """
    page_errors = []
    console_errors = []
    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "console",
        lambda msg: console_errors.append(msg.text) if msg.type == "error" else None,
    )

    response = page.goto(f"http://localhost:8000/{path}")
    assert response is not None
    assert response.status == 200

    expect(page).to_have_title(re.compile(expected_title, re.IGNORECASE))
    expect(page.locator("main#main-content")).to_be_visible()
    assert page_errors == [], f"Unexpected pageerror on {path}: {page_errors}"
    assert console_errors == [], f"Unexpected console errors on {path}: {console_errors}"

