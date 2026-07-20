from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.shared import Inches, Pt, RGBColor


OUTPUT = Path(__file__).resolve().parents[1] / "BUCKEYEQUEST_DEMO_GUIDE.docx"

NAVY = RGBColor(16, 42, 67)
BLUE = RGBColor(46, 116, 181)
MUTED = RGBColor(91, 111, 126)
GREEN = RGBColor(35, 131, 93)
GOLD = RGBColor(154, 104, 28)


def set_run_font(run, *, size=11, color=None, bold=None, italic=None, name="Calibri"):
    run.font.name = name
    run._element.rPr.rFonts.set(qn("w:ascii"), name)
    run._element.rPr.rFonts.set(qn("w:hAnsi"), name)
    run.font.size = Pt(size)
    if color:
        run.font.color.rgb = color
    if bold is not None:
        run.bold = bold
    if italic is not None:
        run.italic = italic


def add_text(doc, text, *, size=11, color=None, bold=False, italic=False, after=6, before=0):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_before = Pt(before)
    paragraph.paragraph_format.space_after = Pt(after)
    paragraph.paragraph_format.line_spacing = 1.25
    run = paragraph.add_run(text)
    set_run_font(run, size=size, color=color, bold=bold, italic=italic)
    return paragraph


def add_heading(doc, text, level=1):
    paragraph = doc.add_paragraph(style=f"Heading {level}")
    paragraph.add_run(text)
    return paragraph


def add_numbered(doc, text):
    paragraph = doc.add_paragraph(style="List Number")
    paragraph.paragraph_format.space_after = Pt(5)
    paragraph.paragraph_format.line_spacing = 1.25
    run = paragraph.add_run(text)
    set_run_font(run, size=11, color=NAVY, bold=True)
    return paragraph


def add_bullet(doc, text):
    paragraph = doc.add_paragraph(style="List Bullet")
    paragraph.paragraph_format.space_after = Pt(4)
    paragraph.paragraph_format.line_spacing = 1.25
    run = paragraph.add_run(text)
    set_run_font(run, size=10.5, color=NAVY)
    return paragraph


def add_instruction(doc, label, text):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Inches(0.38)
    paragraph.paragraph_format.first_line_indent = Inches(-0.18)
    paragraph.paragraph_format.space_after = Pt(5)
    paragraph.paragraph_format.line_spacing = 1.25
    label_run = paragraph.add_run(f"{label}: ")
    set_run_font(label_run, size=10.5, color=BLUE, bold=True)
    detail_run = paragraph.add_run(text)
    set_run_font(detail_run, size=10.5, color=NAVY)
    return paragraph


def add_note(doc, label, text, color=GOLD):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.left_indent = Inches(0.12)
    paragraph.paragraph_format.right_indent = Inches(0.12)
    paragraph.paragraph_format.space_before = Pt(5)
    paragraph.paragraph_format.space_after = Pt(10)
    paragraph.paragraph_format.line_spacing = 1.2
    label_run = paragraph.add_run(f"{label} ")
    set_run_font(label_run, size=10, color=color, bold=True)
    detail_run = paragraph.add_run(text)
    set_run_font(detail_run, size=10, color=NAVY)
    return paragraph


def add_script_beat(doc, time, action, words):
    time_line = doc.add_paragraph()
    time_line.paragraph_format.space_before = Pt(9)
    time_line.paragraph_format.space_after = Pt(3)
    time_run = time_line.add_run(time)
    set_run_font(time_run, size=10, color=GREEN, bold=True)

    action_line = doc.add_paragraph()
    action_line.paragraph_format.space_after = Pt(4)
    action_line.paragraph_format.line_spacing = 1.2
    action_label = action_line.add_run("ON SCREEN: ")
    set_run_font(action_label, size=10.5, color=BLUE, bold=True)
    action_run = action_line.add_run(action)
    set_run_font(action_run, size=10.5, color=NAVY)

    words_line = doc.add_paragraph()
    words_line.paragraph_format.left_indent = Inches(0.18)
    words_line.paragraph_format.space_after = Pt(7)
    words_line.paragraph_format.line_spacing = 1.2
    words_label = words_line.add_run("SAY: ")
    set_run_font(words_label, size=10.5, color=GOLD, bold=True)
    words_run = words_line.add_run(f'“{words}”')
    set_run_font(words_run, size=10.5, color=NAVY, italic=True)


def add_url(doc, label, url, note):
    paragraph = doc.add_paragraph()
    paragraph.paragraph_format.space_after = Pt(6)
    paragraph.paragraph_format.line_spacing = 1.2
    label_run = paragraph.add_run(f"{label}  ")
    set_run_font(label_run, size=10.5, color=NAVY, bold=True)
    url_run = paragraph.add_run(url)
    set_run_font(url_run, size=10.5, color=BLUE, bold=True, name="Courier New")
    note_run = paragraph.add_run(f"  — {note}")
    set_run_font(note_run, size=10.5, color=MUTED)
    return paragraph


def configure_document(doc):
    section = doc.sections[0]
    section.top_margin = Inches(1)
    section.bottom_margin = Inches(1)
    section.left_margin = Inches(1)
    section.right_margin = Inches(1)
    section.header_distance = Inches(0.492)
    section.footer_distance = Inches(0.492)

    styles = doc.styles
    normal = styles["Normal"]
    normal.font.name = "Calibri"
    normal._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
    normal._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
    normal.font.size = Pt(11)
    normal.font.color.rgb = NAVY
    normal.paragraph_format.space_after = Pt(6)
    normal.paragraph_format.line_spacing = 1.25

    for name, size, color, before, after in [
        ("Heading 1", 16, BLUE, 18, 10),
        ("Heading 2", 13, BLUE, 14, 7),
        ("Heading 3", 12, NAVY, 10, 5),
    ]:
        style = styles[name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(size)
        style.font.color.rgb = color
        style.font.bold = True
        style.paragraph_format.space_before = Pt(before)
        style.paragraph_format.space_after = Pt(after)
        style.paragraph_format.line_spacing = 1.1

    for name in ("List Number", "List Bullet"):
        style = styles[name]
        style.font.name = "Calibri"
        style._element.rPr.rFonts.set(qn("w:ascii"), "Calibri")
        style._element.rPr.rFonts.set(qn("w:hAnsi"), "Calibri")
        style.font.size = Pt(11)
        style.font.color.rgb = NAVY
        style.paragraph_format.left_indent = Inches(0.375)
        style.paragraph_format.first_line_indent = Inches(-0.188)
        style.paragraph_format.space_after = Pt(4)
        style.paragraph_format.line_spacing = 1.25

    header = section.header.paragraphs[0]
    header.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    header.paragraph_format.space_after = Pt(0)
    header_run = header.add_run("BUCKEYEQUEST  •  DEMO CLICK GUIDE")
    set_run_font(header_run, size=8.5, color=MUTED, bold=True)

    footer = section.footer.paragraphs[0]
    footer.alignment = WD_ALIGN_PARAGRAPH.CENTER
    footer.paragraph_format.space_before = Pt(0)
    footer_run = footer.add_run("OpenAI Build Week • Education")
    set_run_font(footer_run, size=8.5, color=MUTED)


def build():
    doc = Document()
    configure_document(doc)
    doc.core_properties.title = "BuckeyeQuest Demo Guide"
    doc.core_properties.subject = "Click-by-click demo walkthrough"
    doc.core_properties.author = "BuckeyeQuest"

    # Workshop-agenda opening pattern, adapted for a compact operator guide.
    kicker = doc.add_paragraph()
    kicker.paragraph_format.space_before = Pt(14)
    kicker.paragraph_format.space_after = Pt(4)
    kicker_run = kicker.add_run("OPENAI BUILD WEEK • EDUCATION")
    set_run_font(kicker_run, size=10, color=GREEN, bold=True)

    title = doc.add_paragraph()
    title.paragraph_format.space_before = Pt(0)
    title.paragraph_format.space_after = Pt(6)
    title_run = title.add_run("BuckeyeQuest Demo Guide")
    set_run_font(title_run, size=28, color=NAVY, bold=True)

    subtitle = doc.add_paragraph()
    subtitle.paragraph_format.space_after = Pt(18)
    subtitle.paragraph_format.line_spacing = 1.2
    subtitle_run = subtitle.add_run(
        "Exactly what to open, what to click, and what to say in a short live demo."
    )
    set_run_font(subtitle_run, size=13, color=MUTED)

    add_note(
        doc,
        "THE SIMPLE LOOP",
        "Teacher builds a grade-aware plan → student joins → student makes a choice → AI narrator reacts → teacher gets a support insight.",
        color=GREEN,
    )

    add_heading(doc, "Before you start", level=1)
    add_numbered(doc, "Open the project folder in Terminal and run npm run dev.")
    add_instruction(doc, "Wait", "Leave the Terminal running. It opens the local teacher and student apps.")
    add_numbered(doc, "Open the teacher dashboard, then reset the classroom.")
    add_instruction(doc, "Click", "Reset demo in the top-right corner. This removes any earlier test joins and restores Ava, Noah, and Mia.")
    add_numbered(doc, "Keep a second browser window ready for the student join flow.")
    add_instruction(doc, "Best route", "Click Student view ↗ in the top-right teacher navigation. It opens the student join page in a new tab while the teacher dashboard stays open. The Open student join page ↗ link in the QR card does the same thing.")

    add_heading(doc, "Open these pages", level=1)
    add_url(doc, "Teacher", "http://localhost:5173/teacher", "your main presentation window")
    add_url(doc, "Student", "http://localhost:5174/student?class=BUCKEYE-26", "use after resetting or open it from the teacher dashboard")
    add_note(
        doc,
        "IMPORTANT",
        "The local QR code works on the same computer. For a phone demo after deployment, set VITE_PUBLIC_STUDENT_ORIGIN to the public website address before building.",
    )

    doc.add_page_break()
    add_heading(doc, "Click-by-click live demo", level=1)

    add_numbered(doc, "Start with the teacher planning view.")
    add_instruction(doc, "Click", "Reset demo. Show Class Setup, Teacher Settings, and AI Term Planner. Open one week in Term Plan Explorer, then one daily lesson card.")
    add_instruction(doc, "Say", "Teachers do not start with a finished plan. BuckeyeQuest helps create a reviewable grade-aware term plan, then turns it into a learning day and a useful next step.")

    add_numbered(doc, "Bring a student into the class.")
    add_instruction(doc, "Click", "Generate QR code in Classroom Quick Start.")
    add_instruction(doc, "Click", "Student view ↗ in the top-right navigation, or Open student join page ↗ in the QR card. In the new student window, type your name, for example Ricky, and click Join class.")
    add_instruction(doc, "Show", "Return to the teacher window and point out that your real student entry appears in Student progress.")

    add_numbered(doc, "Show the student’s teacher-assigned learning day.")
    add_instruction(doc, "Click", "One subject row marked Start →. History is best for showing the narrator, Write your own path, and Journey Tutor together.")
    add_instruction(doc, "Say", "The teacher decides the grade, schedule, controls, and available subject missions. The student sees only their assigned learning space, with larger-text and simple-direction tools when needed.")

    add_numbered(doc, "Create the AI narrator moment.")
    add_instruction(doc, "Click", "One answer choice in the scenario. Wait for the Buckeye Narrator card to appear.")
    add_instruction(doc, "Show", "The narrator responds to that exact choice and the student’s grade level. The response is saved with the journey.")

    add_numbered(doc, "Ask the teacher assistant for a next step.")
    add_instruction(doc, "Click", "Return to the teacher window. Leave the suggested question in the text box, then click Ask AI →.")
    add_instruction(doc, "Show", "The response, student names, grounded evidence, and recommended next actions.")
    add_instruction(doc, "Say", "The assistant only uses the class progress supplied to it. If the live service is unavailable, a visible fallback keeps the lesson usable.")

    add_numbered(doc, "Optional: show teacher control over AI recommendations.")
    add_instruction(doc, "Scroll", "To AI Differentiation. Show Noah’s evidence-backed recommendation and the teacher approval controls.")

    doc.add_page_break()
    add_heading(doc, "What to say at the end", level=1)
    add_text(
        doc,
        "“BuckeyeQuest helps teachers generate and review a grade-aware term plan and daily rhythm. Students receive interactive, choice-driven missions; teachers receive a concrete, evidence-backed answer to who needs help next.”",
        size=12,
        color=NAVY,
        italic=True,
        after=12,
    )
    add_text(
        doc,
        "“I built BuckeyeQuest with Codex and GPT-5.6: its classroom model, planner, branching missions, guardrails, offline flow, and tests. NVIDIA’s Llama Nemotron model powers optional live AI.”",
        size=12,
        color=NAVY,
        italic=True,
        after=12,
    )
    add_text(
        doc,
        "“Next, I’ll pilot with Ohio teachers, measure the impact, and build what they ask for.”",
        size=12,
        color=NAVY,
        italic=True,
        after=12,
    )

    add_heading(doc, "If something looks wrong", level=1)
    add_bullet(doc, "If the roster still shows an old test student, click Reset demo once and wait for the teacher page to refresh.")
    add_bullet(doc, "If AI says Fallback response, the demo is still working. Show the response and explain that the app stays usable without a network call.")
    add_bullet(doc, "Do not click Reset demo after joining as yourself unless you want to remove that joined student and start over.")
    add_bullet(doc, "Keep the Terminal window open. The local teacher/student handoff is stored in the running demo server.")
    add_bullet(doc, "For a short video, show the planner in one focused beat: grade, learning goal, full-year plan, and one clickable lesson card. Then spend most of the time on the student choice and teacher insight.")

    add_heading(doc, "Final 60-second check", level=1)
    add_numbered(doc, "Teacher page loads and shows AI configured, AI unavailable, or a live/fallback response honestly.")
    add_numbered(doc, "Student join page accepts your name and your roster entry appears in the teacher window.")
    add_numbered(doc, "A student choice produces a Buckeye Narrator response.")
    add_numbered(doc, "Ask AI produces student-specific evidence and next actions.")
    add_numbered(doc, "Reset demo is available if you need a clean replay.")

    doc.add_page_break()
    add_heading(doc, "Full spoken demo script", level=1)
    add_text(
        doc,
        "Read this as written. It covers the real teacher and student workflow, the reliability story, and accurate Codex/GPT-5.6 use in under three minutes.",
        size=10.5,
        color=MUTED,
        italic=True,
        after=6,
    )
    add_note(
        doc,
        "STARTING POSITION",
        "Keep the teacher dashboard open. Click Reset demo before you begin. Open the student tab only when the script tells you to.",
        color=GREEN,
    )
    add_script_beat(
        doc,
        "0:00 - 0:40",
        "Start at the teacher planner. Show the grade, goal, settings, a few weeks of the plan, and one lesson card.",
        "Teachers do not need one more dashboard to check after school. They need help building a great day before students arrive, and they need a clear next move while students are learning. BuckeyeQuest connects those two moments. Mr. Ricky starts by selecting his fifth-grade class, Ohio learning priorities, subjects, dates, and his own goal: help students explain their thinking with evidence. BuckeyeQuest builds a full-year plan and daily rhythm he can review, adjust, and open down to an individual lesson card. AI suggests; the teacher decides.",
    )
    add_script_beat(
        doc,
        "0:40 - 1:05",
        "Return to the dashboard. Generate the QR code, click Student view ↗, type Ricky, then briefly show the new roster entry.",
        "That plan becomes the student experience. A learner scans the class QR code, enters a name, and appears in Mr. Ricky’s roster. Instead of a generic game menu, the student sees only today’s teacher-assigned subject missions, with simple directions and larger text when helpful.",
    )
    add_script_beat(
        doc,
        "1:05 - 1:30",
        "In the student tab, start the History mission, choose one answer, and pause on the narrator response.",
        "Let’s open history. Ricky reads a real moment, weighs three choices, and decides what to do. That choice changes what happens next. Buckeye Narrator responds to the exact decision in age-appropriate language, while the journey saves the choice and reasoning path for the teacher.",
    )
    add_script_beat(
        doc,
        "1:30 - 1:45",
        "Show Write your own path and Ask your journey tutor. Do not wait for a response.",
        "Ricky can also ask the tutor a question or write an alternate path. Those responses use the current scene, Ricky’s grade, and Mr. Ricky’s learning goal—so they guide learning instead of becoming a random chatbot.",
    )
    add_script_beat(
        doc,
        "1:45 - 2:07",
        "Return to AI Classroom Assistant, use the suggested question, and show the evidence and actions.",
        "Now back to Mr. Ricky. He does not have to read every answer or manage a spreadsheet. He asks, ‘Who needs help before tomorrow’s test?’ BuckeyeQuest gives him names, the actual evidence behind the recommendation, and a next step he can use tomorrow. The external AI receives anonymous student labels, not names.",
    )
    add_script_beat(
        doc,
        "2:07 - 2:23",
        "Show Personalized Next Journeys and AI Differentiation with Noah’s review card.",
        "And it does not take control away from him. When a student shows strong reasoning, BuckeyeQuest suggests a next challenge and explains why. Mr. Ricky can approve it or keep the current level.",
    )
    add_script_beat(
        doc,
        "2:23 - 2:38",
        "Point to Offline-ready PWA and Reset demo.",
        "If the network is down, the learning day still works with cached content and clear fallbacks. It is installable, local-first, and one click resets the demo.",
    )
    add_script_beat(
        doc,
        "2:38 - 2:57",
        "Hold teacher and student views side by side.",
        "I built BuckeyeQuest with Codex and GPT-5.6: its classroom model, planner, branching missions, guardrails, offline flow, and tests. NVIDIA Llama Nemotron powers optional live AI. Next, I’ll pilot with Ohio teachers, measure the impact, and build what they ask for.",
    )

    doc.save(OUTPUT)
    print(OUTPUT)


if __name__ == "__main__":
    build()
