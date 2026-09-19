from reportlab.lib.pagesizes import A4
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_RIGHT
import io
from datetime import datetime

# ── Color Palette ────────────────────────────────────────────────────
DARK_BG      = colors.HexColor('#0f1117')
NAVY         = colors.HexColor('#161b27')
CARD         = colors.HexColor('#1e2438')
BLUE         = colors.HexColor('#3b82f6')
GREEN        = colors.HexColor('#22c55e')
RED          = colors.HexColor('#ef4444')
ORANGE       = colors.HexColor('#f97316')
YELLOW       = colors.HexColor('#eab308')
GRAY         = colors.HexColor('#6b7280')
LIGHT        = colors.HexColor('#f9fafb')
WHITE        = colors.white

def severity_color(severity):
    s = severity.upper() if severity else ''
    if s == 'CRITICAL': return RED
    if s == 'HIGH':     return ORANGE
    if s == 'MEDIUM':   return YELLOW
    if s == 'LOW':      return GREEN
    return GRAY

def generate_report(data, report_type="code"):
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        rightMargin=15*mm,
        leftMargin=15*mm,
        topMargin=15*mm,
        bottomMargin=15*mm
    )

    styles = getSampleStyleSheet()
    elements = []

    # ── Custom Styles ─────────────────────────────────────────────────
    title_style = ParagraphStyle('title',
        fontSize=22, textColor=WHITE, fontName='Helvetica-Bold',
        alignment=TA_LEFT, spaceAfter=2)

    subtitle_style = ParagraphStyle('subtitle',
        fontSize=10, textColor=GRAY, fontName='Helvetica',
        alignment=TA_LEFT, spaceAfter=4)

    section_style = ParagraphStyle('section',
        fontSize=8, textColor=GRAY, fontName='Helvetica-Bold',
        alignment=TA_LEFT, spaceAfter=4, spaceBefore=12)

    body_style = ParagraphStyle('body',
        fontSize=9, textColor=LIGHT, fontName='Helvetica',
        alignment=TA_LEFT, spaceAfter=3, leading=14)

    mono_style = ParagraphStyle('mono',
        fontSize=8, textColor=BLUE, fontName='Helvetica',
        alignment=TA_LEFT, spaceAfter=2)

    fix_style = ParagraphStyle('fix',
        fontSize=9, textColor=GREEN, fontName='Helvetica',
        alignment=TA_LEFT, spaceAfter=2, leading=14)

    tip_style = ParagraphStyle('tip',
        fontSize=9, textColor=LIGHT, fontName='Helvetica',
        alignment=TA_LEFT, spaceAfter=2, leading=13)

    # ── Header ────────────────────────────────────────────────────────
    header_data = [[
        Paragraph('🛡️ ShieldAI', title_style),
        Paragraph(f'Generated: {datetime.now().strftime("%d %b %Y %H:%M")}', subtitle_style)
    ]]
    header_table = Table(header_data, colWidths=[120*mm, 60*mm])
    header_table.setStyle(TableStyle([
        ('BACKGROUND',  (0,0), (-1,-1), NAVY),
        ('ROWPADDING',  (0,0), (-1,-1), 10),
        ('VALIGN',      (0,0), (-1,-1), 'MIDDLE'),
        ('ALIGN',       (1,0), (1,0),   'RIGHT'),
        ('ROUNDEDCORNERS', [4,4,4,4]),
    ]))
    elements.append(header_table)
    elements.append(Spacer(1, 6*mm))

    # ── Summary Card ──────────────────────────────────────────────────
    risk_color = severity_color(data.get('risk_level', ''))
    risk_text  = f"{data.get('risk_level','N/A')} — {data.get('risk_score','N/A')}/10"

    summary_data = [[
        Paragraph('ASSESSMENT SUMMARY', section_style),
        Paragraph(risk_text, ParagraphStyle('risk',
            fontSize=11, textColor=risk_color,
            fontName='Helvetica-Bold', alignment=TA_RIGHT))
    ]]
    summary_table = Table(summary_data, colWidths=[120*mm, 60*mm])
    summary_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD),
        ('ROWPADDING', (0,0), (-1,-1), 10),
        ('VALIGN',     (0,0), (-1,-1), 'MIDDLE'),
    ]))
    elements.append(summary_table)

    summary_body = [[Paragraph(data.get('summary', 'No summary available.'), body_style)]]
    summary_body_table = Table(summary_body, colWidths=[180*mm])
    summary_body_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), CARD),
        ('ROWPADDING', (0,0), (-1,-1), 10),
        ('TOPPADDING', (0,0), (-1,-1), 2),
    ]))
    elements.append(summary_body_table)
    elements.append(Spacer(1, 6*mm))

    # ── Vulnerabilities ───────────────────────────────────────────────
    vulns = data.get('vulnerabilities', [])
    if vulns:
        elements.append(Paragraph(
            f'IDENTIFIED VULNERABILITIES ({len(vulns)})', section_style))
        elements.append(Spacer(1, 2*mm))

        for vuln in vulns:
            sev   = vuln.get('severity', 'LOW')
            scolor = severity_color(sev)

            # Vuln header
            vuln_header = [[
                Paragraph(vuln.get('name', 'Unknown'), ParagraphStyle('vh',
                    fontSize=11, textColor=WHITE, fontName='Helvetica-Bold')),
                Paragraph(sev, ParagraphStyle('vs',
                    fontSize=9, textColor=scolor,
                    fontName='Helvetica-Bold', alignment=TA_RIGHT))
            ]]
            vh_table = Table(vuln_header, colWidths=[140*mm, 40*mm])
            vh_table.setStyle(TableStyle([
                ('BACKGROUND',   (0,0), (-1,-1), CARD),
                ('ROWPADDING',   (0,0), (-1,-1), 8),
                ('VALIGN',       (0,0), (-1,-1), 'MIDDLE'),
                ('LINEAFTER',    (0,0), (0,0), 3, scolor),
                ('LEFTPADDING',  (0,0), (0,0), 10),
            ]))
            elements.append(vh_table)

            # Vuln details
            details = [
                ['LOCATION',         vuln.get('location', '-')],
                ['DESCRIPTION',      vuln.get('description', '-')],
                ['EXPLOIT SCENARIO', vuln.get('exploit_scenario', '-')],
                ['OWASP MAPPING',    vuln.get('owasp', '-')],
                ['RECOMMENDED FIX',  vuln.get('fix', '-')],
            ]

            for label, value in details:
                is_fix = label == 'RECOMMENDED FIX'
                val_style = fix_style if is_fix else body_style
                bg = colors.HexColor('#052e16') if is_fix else CARD

                row = [[
                    Paragraph(label, ParagraphStyle('lbl',
                        fontSize=7, textColor=GRAY,
                        fontName='Helvetica-Bold')),
                    Paragraph(str(value), val_style)
                ]]
                row_table = Table(row, colWidths=[35*mm, 145*mm])
                row_table.setStyle(TableStyle([
                    ('BACKGROUND', (0,0), (-1,-1), bg),
                    ('ROWPADDING', (0,0), (-1,-1), 6),
                    ('VALIGN',     (0,0), (-1,-1), 'TOP'),
                    ('LINEABOVE',  (0,0), (-1,-1), 0.5,
                     colors.HexColor('#2a2f3d')),
                ]))
                elements.append(row_table)

            elements.append(Spacer(1, 4*mm))

    # ── Secure Coding Tips ────────────────────────────────────────────
    tips = data.get('secure_coding_tips', [])
    if tips:
        elements.append(Paragraph('SECURE CODING TIPS', section_style))
        tips_data = [[
            Paragraph(f'→  {tip}', tip_style)
        ] for tip in tips]
        tips_table = Table(tips_data, colWidths=[180*mm])
        tips_table.setStyle(TableStyle([
            ('BACKGROUND', (0,0), (-1,-1), CARD),
            ('ROWPADDING', (0,0), (-1,-1), 6),
            ('LINEABOVE',  (0,0), (-1,-1), 0.5,
             colors.HexColor('#2a2f3d')),
        ]))
        elements.append(tips_table)
        elements.append(Spacer(1, 6*mm))

    # ── Footer ────────────────────────────────────────────────────────
    footer_data = [[Paragraph(
        'ShieldAI v1.0 — AI-Based Vulnerability Detection and Assessment System  |  For educational use only',
        ParagraphStyle('footer', fontSize=7, textColor=GRAY,
                      fontName='Helvetica', alignment=TA_CENTER)
    )]]
    footer_table = Table(footer_data, colWidths=[180*mm])
    footer_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), NAVY),
        ('ROWPADDING', (0,0), (-1,-1), 6),
    ]))
    elements.append(footer_table)

    # ── Build PDF ─────────────────────────────────────────────────────
    doc.build(elements,
        onFirstPage=lambda c, d: c.setFillColor(DARK_BG),
        onLaterPages=lambda c, d: c.setFillColor(DARK_BG)
    )

    buffer.seek(0)
    return buffer