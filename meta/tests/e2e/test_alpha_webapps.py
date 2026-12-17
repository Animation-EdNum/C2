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
        ("alpha/webapps/teacher/tableau_blanc.html", r"Tableau blanc"),
        ("alpha/webapps/bulle_filtres.html", r"Bulle de filtres"),
        ("alpha/webapps/chasseur_infox.html", r"Chasseur d'infox"),
        ("alpha/webapps/cherche_et_trouve.html", r"Cherche et trouve"),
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


def test_tableau_blanc_interactive_workflow_and_i18n(page: Page):
    page_errors = []
    console_errors = []
    missing_icons = []
    responses_404 = []

    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "console",
        lambda msg: (
            console_errors.append(msg.text)
            if msg.type == "error"
            else (missing_icons.append(msg.text) if "not found in subset" in msg.text else None)
        ),
    )
    page.on("response", lambda res: responses_404.append(res.url) if res.status == 404 else None)

    page.goto("http://localhost:8000/alpha/webapps/teacher/tableau_blanc.html")
    expect(page.locator("#wbCanvas")).to_be_visible()

    box = page.locator("#wbCanvas").bounding_box()
    assert box is not None

    # Draw a rectangle via real mouse drag
    page.locator('button[data-tool="rect"]').click()
    page.mouse.move(box["x"] + 260, box["y"] + 160)
    page.mouse.down()
    page.mouse.move(box["x"] + 430, box["y"] + 270, steps=6)
    page.mouse.up()

    # Add a sticky note via tool click + canvas click, then Escape to exit editor
    page.locator('button[data-tool="sticky"]').click()
    page.mouse.click(box["x"] + 620, box["y"] + 230)
    page.keyboard.press("Escape")

    # Add a text element via tool 3 (Texte): click canvas, type real text, Escape to commit
    page.locator('button[data-tool="text"]').click()
    page.mouse.click(box["x"] + 500, box["y"] + 150)
    expect(page.locator("#wbTextEditor")).to_be_visible()
    page.keyboard.type("Salut TBI")
    page.keyboard.press("Escape")
    saved_texts = page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements.filter(e => e.type === 'text').map(e => e.text))()")
    assert saved_texts == ["Salut TBI"], f"Expected typed text to persist, got {saved_texts}"

    count = page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements.length)()")
    assert count == 3, f"Expected 3 elements after drawing rect, sticky note & text, got {count}"

    # Select the rectangle on canvas, then switch render style to clean and background to grid
    page.mouse.click(box["x"] + 340, box["y"] + 210)
    page.locator('#wbInspector .wb-seg-row[data-prop="renderStyle"] button[data-val="clean"]').click()
    page.locator("#wbBgBtn").click()
    page.locator('#wbBgPopover button[data-bg="grid"]').click()

    bg = page.evaluate("(() => window.WhiteboardEngine.getActivePage().background)()")
    assert bg == "grid"

    # Undo renderStyle change, then undo text edit (restores text before edit), undo text creation, then Redo
    page.locator("#wbUndoBtn").click()
    assert page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements[0].renderStyle)()") == "sketch"
    assert page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements.length)()") == 3

    page.locator("#wbUndoBtn").click()
    page.locator("#wbUndoBtn").click()
    assert page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements.length)()") == 2
    page.locator("#wbRedoBtn").click()
    assert page.evaluate("(() => window.WhiteboardEngine.getActivePage().elements.length)()") == 3

    # Add a second page and switch back
    page.locator("#wbAddPageBtn").click()
    expect(page.locator("#wbPageIndicator")).to_have_text("Page 2 / 2")

    # Test TBI / Projection mode covers full viewport and exits cleanly
    page.locator("#projection-toggle-btn").click()
    page.wait_for_timeout(120)
    proj_state = page.evaluate("""(() => {
        const cb = document.querySelector('#wbCanvas').getBoundingClientRect();
        return {
            hasProj: document.body.classList.contains('projection'),
            x: Math.round(cb.x),
            y: Math.round(cb.y),
            width: Math.round(cb.width),
            height: Math.round(cb.height),
            vw: window.innerWidth,
            vh: window.innerHeight
        };
    })()""")
    assert proj_state["hasProj"] is True
    assert proj_state["x"] == 0 and proj_state["y"] == 0
    assert proj_state["width"] == proj_state["vw"] and proj_state["height"] == proj_state["vh"]
    expect(page.locator("#wbExitProjectionBtn")).to_be_visible()

    page.locator("#wbExitProjectionBtn").click()
    page.wait_for_timeout(120)
    assert page.evaluate("(() => document.body.classList.contains('projection'))()") is False
    expect(page.locator(".app-header")).to_be_visible()

    # Verify de-CH localization via ?lang=de
    page.goto("http://localhost:8000/alpha/webapps/teacher/tableau_blanc.html?lang=de")
    expect(page.locator('h1 span[data-i18n="tableau_blanc.title"]')).to_have_text("Whiteboard")

    assert page_errors == [], f"Unexpected pageerror: {page_errors}"
    assert console_errors == [], f"Unexpected console errors: {console_errors}"
    assert missing_icons == [], f"Missing FA subset icons: {missing_icons}"
    assert responses_404 == [], f"Unexpected 404 responses: {responses_404}"


def test_cherche_et_trouve_gameplay_and_i18n(page: Page):
    page_errors = []
    console_errors = []
    missing_icons = []
    responses_404 = []

    page.on("pageerror", lambda err: page_errors.append(str(err)))
    page.on(
        "console",
        lambda msg: (
            console_errors.append(msg.text)
            if msg.type == "error"
            else (missing_icons.append(msg.text) if "not found in subset" in msg.text else None)
        ),
    )
    page.on("response", lambda res: responses_404.append(res.url) if res.status == 404 else None)

    page.goto("http://localhost:8000/alpha/webapps/cherche_et_trouve.html")
    expect(page.locator("#chercher-grid .board-tile")).to_have_count(15)

    # Wrong tile click triggers 3-second anti-spam cooldown blocking immediate target clicks
    first_id = page.locator("#word-pill-0").get_attribute("data-item-id")
    assert first_id is not None
    wrong_id = page.evaluate(
        "(() => { const st = window.ChercheTrouveEngine.getState(); return st.boardItemIds.find((id) => !st.activeTargetIds.includes(id)); })()"
    )
    assert wrong_id is not None
    page.locator(f'#chercher-grid .board-tile[data-item-id="{wrong_id}"]').click()
    expect(page.locator("#cooldown-banner")).to_be_visible()
    expect(page.locator("#cooldown-banner-text")).to_contain_text("⏳")
    expect(page.locator("#game-stage")).to_have_class(re.compile(r"is-cooldown"))
    page.locator(f'#chercher-grid .board-tile[data-item-id="{first_id}"]').click()
    expect(page.locator("#hud-progress")).to_have_text("0 / 15")

    # Once cooldown ends, matching the first active word pill succeeds
    expect(page.locator("#cooldown-banner")).to_be_hidden(timeout=5000)
    page.locator(f'#chercher-grid .board-tile[data-item-id="{first_id}"]').click()
    expect(page.locator("#hud-progress")).to_have_text("1 / 15")

    # Switch to 50-tile Difficile grid (10x5) and verify bottom dock stays visible
    page.locator("#diff-hard").click()
    expect(page.locator("#chercher-grid .board-tile")).to_have_count(50)
    expect(page.locator("#words-dock")).to_be_visible()

    # Switch typography to DYS and toggle timer visibility
    page.locator("#typo-dys").click()
    expect(page.locator("#game-stage")).to_have_class(re.compile(r"typo-dys"))
    page.locator("#timer-toggle-btn").click()
    expect(page.locator("#timer-toggle-btn")).to_have_attribute("aria-pressed", "false")

    # Switch to Mode 2 (1 image -> 3 mots) and answer the correct choice
    page.locator("#tab-find-word").click()
    expect(page.locator("#panel-find-word")).to_have_class(re.compile(r"active"))
    expect(page.locator("#reverse-illustration svg")).to_be_visible()
    page.locator('#reverse-choices .choice-word-btn[data-correct="1"]').click()
    expect(page.locator("#hud-progress")).to_have_text("1 / 20")

    # Toggle TBI projection mode on and off
    page.locator("#options-menu-btn").click()
    page.locator("#projection-toggle-btn").click()
    assert page.evaluate("(() => document.body.classList.contains('projection'))()") is True
    page.keyboard.press("Escape")

    # Verify de-CH localization via ?lang=de
    page.goto("http://localhost:8000/alpha/webapps/cherche_et_trouve.html?lang=de")
    expect(page.locator('h1 span[data-i18n="cherche_et_trouve.title"]')).to_have_text("Such und find")

    # Complete an easy round with visible timer and confirm victory panel + elapsed time stay visible
    page.evaluate("(() => { localStorage.removeItem('c2_cherche_trouve_timer'); })()")
    page.goto("http://localhost:8000/alpha/webapps/cherche_et_trouve.html?lang=fr")
    for _ in range(15):
        target_id = page.evaluate("(() => window.ChercheTrouveEngine.getState().activeTargetIds.find(Boolean))()")
        assert target_id is not None
        page.locator(f'#chercher-grid .board-tile[data-item-id="{target_id}"]').click()
    expect(page.locator("#victory-panel")).to_be_visible()
    expect(page.locator("#victory-time")).to_be_visible()
    expect(page.locator("#victory-time-text")).to_contain_text("Temps réalisé")
    expect(page.locator("#victory-best-time")).to_be_visible()

    assert page_errors == [], f"Unexpected pageerror: {page_errors}"
    assert console_errors == [], f"Unexpected console errors: {console_errors}"
    assert missing_icons == [], f"Missing FA subset icons: {missing_icons}"
    assert responses_404 == [], f"Unexpected 404 responses: {responses_404}"


