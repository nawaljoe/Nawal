const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.title = 'Perancangan Pelaksanaan Takwim 2027';
const NAVY = '0B1E6B', DEEP = 'E9EDF8', RED = 'E3202B', WHITE = 'FFFFFF', ICE = 'C9D3F5';
const s = pres.addSlide();
s.background = { color: WHITE };

// background diagonal layers
s.addShape(pres.shapes.PARALLELOGRAM, { x: -1.2, y: 3.9, w: 6.2, h: 2.2, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });

// small red accent corner (top-left)
s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.35, y: 0.35, w: 0.9, h: 0.3, fill: { color: RED }, line: { color: RED, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 1.05, y: 0.35, w: 0.45, h: 0.3, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });

// main red banner
s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.5, y: 1.0, w: 8.8, h: 2.6, fill: { color: RED }, line: { color: RED, width: 0 }, shadow: { type: 'outer', color: '000000', opacity: 0.35, blur: 12, offset: 4, angle: 90 } });
s.addText('PERANCANGAN PELAKSANAAN', { x: 1.5, y: 1.3, w: 7.0, h: 0.5, fontFace: 'Arial', fontSize: 22, bold: true, color: WHITE, charSpacing: 2, margin: 0, isTextBox: true });
s.addText('Takwim 2027', { x: 1.5, y: 1.85, w: 7.0, h: 1.4, fontFace: 'Arial', fontSize: 72, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });

// subtitle block
s.addText('PORTFOLIO HAL EHWAL AGAMA ISLAM', { x: 0.6, y: 3.85, w: 8.8, h: 0.5, fontFace: 'Arial', fontSize: 26, bold: true, color: NAVY, margin: 0, isTextBox: true });
s.addText('Negeri Johor', { x: 0.6, y: 4.4, w: 8.8, h: 0.55, fontFace: 'Arial', fontSize: 30, bold: true, color: RED, margin: 0, isTextBox: true });

// bottom-right corner accents
s.addShape(pres.shapes.PARALLELOGRAM, { x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED }, line: { color: RED, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });

s.addNotes('Slide 1: Tajuk. Perancangan Pelaksanaan Takwim 2027, Portfolio Hal Ehwal Agama Islam Negeri Johor.');

// ---------- Slide 2: 2.0 Latar Belakang ----------
const s2 = pres.addSlide();
s2.background = { color: WHITE };
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });
s2.addShape(pres.shapes.PARALLELOGRAM, { x: -1.2, y: 4.6, w: 5.2, h: 1.8, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 0.35, y: 0.3, w: 0.9, h: 0.3, fill: { color: RED }, line: { color: RED, width: 0 } });
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 1.05, y: 0.3, w: 0.45, h: 0.3, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
// heading banner
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 0.5, y: 0.85, w: 6.6, h: 1.1, fill: { color: RED }, line: { color: RED, width: 0 }, shadow: { type: 'outer', color: '000000', opacity: 0.3, blur: 10, offset: 3, angle: 90 } });
s2.addText('2.0  LATAR BELAKANG', { x: 1.1, y: 0.85, w: 5.8, h: 1.1, fontFace: 'Arial', fontSize: 32, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });
// body
s2.addText('Perancangan program dan aktiviti tahun 2027 dirangka bagi memastikan setiap inisiatif berkaitan hal ehwal agama Islam Negeri Johor dapat dilaksanakan secara terancang, tersusun dan berimpak tinggi, selaras dengan aspirasi pembangunan serta kesejahteraan ummah di Negeri Johor.', { x: 0.6, y: 2.3, w: 8.8, h: 2.7, fontFace: 'Arial', fontSize: 22, bold: true, color: NAVY, margin: 0, valign: 'top', paraSpaceAfter: 0, lineSpacingMultiple: 1.15, isTextBox: true });
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED }, line: { color: RED, width: 0 } });
s2.addShape(pres.shapes.PARALLELOGRAM, { x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: NAVY }, line: { color: NAVY, width: 0 } });
s2.addNotes('Slide 2: 2.0 Latar Belakang (Pilihan 2 - Strategik dan berorientasikan perancangan).');
pres.writeFile({ fileName: 'takwim-2027.pptx' }).then(() => console.log('ok'));
