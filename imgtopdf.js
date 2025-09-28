const fs = require('fs/promises');
const path = require('path');
const { PDFDocument } = require('pdf-lib');
const sharp = require('sharp');

const IMAGE_DIR = './output/outputImages/java1';
const OUTPUT_PDF = './output/outputPdfs/java1.pdf';

async function createPdfFromOrderedImages() {
    const files = await fs.readdir(IMAGE_DIR);

    const imageFiles = files
        .filter(file => /^page-\d+\.(jpg|jpeg|png)$/i.test(file))
        .sort((a, b) => {
            const numA = parseInt(a.match(/\d+/)[0], 10);
            const numB = parseInt(b.match(/\d+/)[0], 10);
            return numA - numB;
        });

    const pdfDoc = await PDFDocument.create();

    for (const fileName of imageFiles) {
        const filePath = path.join(IMAGE_DIR, fileName);
        const imageBuffer = await fs.readFile(filePath);

        const image = sharp(imageBuffer);
        const metadata = await image.metadata();

        const resizedBuffer = await image
            .resize({ width: Math.min(metadata.width, 595) }) 
            .jpeg()
            .toBuffer();

        const jpgImage = await pdfDoc.embedJpg(resizedBuffer);
        const page = pdfDoc.addPage([jpgImage.width, jpgImage.height]);

        page.drawImage(jpgImage, {
            x: 0,
            y: 0,
            width: jpgImage.width,
            height: jpgImage.height,
        });

        console.log(`📄 Added: ${fileName}`);
    }

    const pdfBytes = await pdfDoc.save();
    await fs.writeFile(OUTPUT_PDF, pdfBytes);

    console.log(`✅ PDF created: ${OUTPUT_PDF}`);
}

createPdfFromOrderedImages().catch(console.error);
