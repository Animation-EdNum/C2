import re
import pytest
from playwright.sync_api import Page, expect


def test_reseau_de_tri_has_correct_title(page: Page):
    page.goto("http://localhost:8000/alpha/webapps/reseau_de_tri.html")
    expect(page).to_have_title(re.compile("Réseau de tri"))


def test_coffre_fort_has_correct_title(page: Page):
    page.goto("http://localhost:8000/alpha/webapps/coffre_fort.html")
    expect(page).to_have_title(re.compile("Coffre-fort numérique"))


def test_compresseur_magique_has_correct_title(page: Page):
    page.goto("http://localhost:8000/alpha/webapps/compresseur_magique.html")
    expect(page).to_have_title(re.compile("Compresseur magique"))


@pytest.mark.parametrize(
    "path,expected_title",
    [
        ("alpha/webapps/teacher/createur_groupes.html", r"Créateur de groupes"),
        ("alpha/webapps/bulle_filtres.html", r"Bulle de filtres"),
        ("alpha/webapps/chasseur_infox.html", r"Chasseur d'infox"),
        ("alpha/webapps/crediter_image.html", r"Atelier TASL"),
        ("alpha/webapps/dresseur_neurones.html", r"Dresseur de neurones"),
        ("alpha/webapps/fabrique_recette.html", r"Fabrique de recettes"),
        ("alpha/webapps/generateur_legendes.html", r"Générateur de légendes"),
        ("alpha/webapps/portes_logiques.html", r"Atelier des portes logiques"),
        ("alpha/webapps/rendu_monnaie.html", r"Rendu de monnaie"),
        ("alpha/webapps/reseau_villages.html", r"Réseau des villages"),
        ("alpha/webapps/simulateur_reseau_dns.html", r"Simulateur réseau"),
    ],
)
def test_alpha_webapp_loads_cleanly(page: Page, path: str, expected_title: str):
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

    title = page.title().strip()
    assert title != "", f"Title is empty for {path}"
    expect(page).to_have_title(re.compile(expected_title, re.IGNORECASE))
    expect(page.locator("main").first).to_be_visible()
    assert page_errors == [], f"Unexpected pageerror on {path}: {page_errors}"
    assert console_errors == [], f"Unexpected console errors on {path}: {console_errors}"

