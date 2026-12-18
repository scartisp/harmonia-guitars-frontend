import { jsPDF } from 'jspdf';
import { DAYS, FOCUS_LABELS, UNTITLED, dayMinutes, sortDays, totalMinutes } from './schedule';
import { formatDate, formatMinutes } from './time';

const DAY_NAMES = {
    sun: 'Sunday', mon: 'Monday', tue: 'Tuesday', wed: 'Wednesday', thu: 'Thursday', fri: 'Friday', sat: 'Saturday',
};

const INDIGO_DEEP = [31, 37, 69];
const INDIGO = [61, 74, 124];
const ORANGE = [255, 151, 42];
const GREY = [110, 110, 120];

const fileName = title =>
    `${(title || UNTITLED).replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'schedule'}.pdf`;

// Builds a printable PDF of a schedule and downloads it (the browser saves it to Downloads).
// techniqueInfo: optional { [name]: { types, genres, difficulty } } for technique details.
export const downloadSchedulePdf = (schedule, techniqueInfo = {}) => {
    const doc = new jsPDF({ unit: 'pt', format: 'a4' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 48;
    const width = pageWidth - margin * 2;
    let y = 0;

    const ensureSpace = needed => {
        if (y + needed > pageHeight - margin) {
            doc.addPage();
            y = margin;
        }
    };

    const write = (text, { size = 11, color = INDIGO_DEEP, style = 'normal', indent = 0, gap = 4 } = {}) => {
        doc.setFont('helvetica', style);
        doc.setFontSize(size);
        doc.setTextColor(...color);
        const lines = doc.splitTextToSize(text, width - indent);
        for (const line of lines) {
            ensureSpace(size + gap);
            doc.text(line, margin + indent, y + size);
            y += size + gap;
        }
    };

    // header band
    doc.setFillColor(...INDIGO_DEEP);
    doc.rect(0, 0, pageWidth, 110, 'F');
    doc.setFillColor(...ORANGE);
    doc.rect(0, 110, pageWidth, 4, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(24);
    doc.setTextColor(...ORANGE);
    doc.text(doc.splitTextToSize((schedule.title || UNTITLED).toUpperCase(), width)[0], margin, 52);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(11);
    doc.setTextColor(246, 238, 227);
    const facts = [
        schedule.level,
        FOCUS_LABELS[schedule.focus] ?? schedule.focus,
        `${formatMinutes(totalMinutes(schedule))} a week`,
        schedule.rating_count > 0 ? `rated ${Number(schedule.rating).toFixed(1)}/10` : null,
    ].filter(Boolean).join('   ·   ');
    doc.text(facts, margin, 78);
    doc.setFontSize(9);
    doc.text('Harmonia Guitars practice schedule', margin, 96);
    y = 140;

    if (schedule.description) {
        write(schedule.description, { size: 11, color: GREY, gap: 5 });
        y += 10;
    }

    const days = sortDays(schedule.days).filter(d => DAYS.includes(d.day));
    if (days.length === 0) write('No practice days yet.', { color: GREY });

    for (const day of days) {
        ensureSpace(60);
        doc.setFillColor(...INDIGO);
        doc.roundedRect(margin, y, width, 26, 5, 5, 'F');
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(13);
        doc.setTextColor(246, 238, 227);
        doc.text(DAY_NAMES[day.day], margin + 12, y + 17.5);
        doc.setTextColor(...ORANGE);
        doc.text(formatMinutes(dayMinutes(day)), margin + width - 12, y + 17.5, { align: 'right' });
        y += 36;

        if (day.items.length === 0) write('Rest day', { color: GREY, indent: 12 });
        for (const item of day.items) {
            if (item.kind === 'song') {
                write(`${item.title}${item.artist ? ` - ${item.artist}` : ''}   (${formatMinutes(item.minutes)})`,
                    { style: 'bold', indent: 12 });
                write(`Song${item.genre ? ` · ${item.genre}` : ''}`, { size: 9, color: GREY, indent: 12 });
                for (const technique of item.techniques) {
                    write(`- ${technique}  (practised in this song)`, { size: 10, color: GREY, indent: 30, gap: 3 });
                }
            } else {
                write(`${item.name}   (${formatMinutes(item.minutes)})`, { style: 'bold', indent: 12 });
                const info = techniqueInfo[item.name];
                write(info
                    ? `Technique · ${info.types.join(', ')} · difficulty ${info.difficulty}/5`
                    : 'Technique', { size: 9, color: GREY, indent: 12 });
            }
            y += 4;
        }
        y += 10;
    }

    if (schedule.goals?.length) {
        y += 6;
        ensureSpace(40);
        write('GOALS', { size: 14, style: 'bold', color: ORANGE, gap: 8 });
        for (const goal of schedule.goals) {
            write(`- ${goal.title}`, { style: 'bold', indent: 6 });
            write(`target: ${formatDate(goal.target)}`, { size: 9, color: GREY, indent: 16, gap: 8 });
        }
    }

    doc.save(fileName(schedule.title));
};
