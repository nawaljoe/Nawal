const pptxgen = require('pptxgenjs');
const pres = new pptxgen();
pres.layout = 'LAYOUT_16x9'; // 10 x 5.625
pres.title = 'Perancangan Pelaksanaan Takwim 2027';
const NAVY = '0B1E6B', DEEP = '07124A', RED = 'E3202B', WHITE = 'FFFFFF', ICE = 'C9D3F5';
const s = pres.addSlide();
s.background = { color: NAVY };

// background diagonal layers
s.addShape(pres.shapes.PARALLELOGRAM, { x: -1.2, y: 3.9, w: 6.2, h: 2.2, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 6.4, y: -0.9, w: 4.8, h: 1.9, fill: { color: DEEP }, line: { color: DEEP, width: 0 } });

// small red accent corner (top-left)
s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.35, y: 0.35, w: 0.9, h: 0.3, fill: { color: RED }, line: { color: RED, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 1.05, y: 0.35, w: 0.45, h: 0.3, fill: { color: WHITE }, line: { color: WHITE, width: 0 } });

// main red banner
s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.6, y: 1.25, w: 8.2, h: 2.3, fill: { color: RED }, line: { color: RED, width: 0 }, shadow: { type: 'outer', color: '000000', opacity: 0.35, blur: 12, offset: 4, angle: 90 } });
s.addText('PERANCANGAN PELAKSANAAN', { x: 1.5, y: 1.55, w: 6.4, h: 0.4, fontFace: 'Arial', fontSize: 16, bold: true, color: 'FFD9DB', charSpacing: 4, margin: 0, isTextBox: true });
s.addText('Takwim 2027', { x: 1.5, y: 1.95, w: 6.4, h: 1.2, fontFace: 'Arial', fontSize: 56, bold: true, color: WHITE, margin: 0, valign: 'middle', isTextBox: true });

// subtitle block
s.addText('PORTFOLIO HAL EHWAL AGAMA ISLAM', { x: 0.7, y: 3.85, w: 8, h: 0.4, fontFace: 'Arial', fontSize: 20, bold: true, color: WHITE, charSpacing: 2, margin: 0, isTextBox: true });
s.addText('Negeri Johor', { x: 0.7, y: 4.3, w: 8, h: 0.45, fontFace: 'Arial', fontSize: 20, color: ICE, margin: 0, isTextBox: true });

// bottom-right corner accents
s.addShape(pres.shapes.PARALLELOGRAM, { x: 8.55, y: 5.05, w: 0.6, h: 0.22, fill: { color: RED }, line: { color: RED, width: 0 } });
s.addShape(pres.shapes.PARALLELOGRAM, { x: 9.05, y: 5.05, w: 0.6, h: 0.22, fill: { color: WHITE }, line: { color: WHITE, width: 0 } });

s.addNotes('Slide 1: Tajuk. Perancangan Pelaksanaan Takwim 2027, Portfolio Hal Ehwal Agama Islam Negeri Johor.');
pres.writeFile({ fileName: 'takwim-2027-slide1.pptx' }).then(() => console.log('ok'));
