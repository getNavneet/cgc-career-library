const axios = require('axios');
const fs = require('fs').promises;
const path = require('path');

// --- CONFIGURATION ---
const config = {
  // The base URL pattern. The '{{page}}' will be replaced with the formatted page number.
  // baseUrl: 'https://www.cgccareerlibrary.com/flips/aptitude/images/aptitude_page-{{page}}.jpg',
  baseUrl: `https://www.cgccareerlibrary.com/flips/java/images/java_pages-to-jpg-{{page}}.jpg`,
  // The folder where images will be saved.
  outputFolder: 'downloaded_images',
  // The page number to start from.
  startPage: 1,
  // The number of digits for the page number (e.g., 4 means '0001').
  pagePadding: 4,
};

// --- MAIN DOWNLOAD FUNCTION ---
async function downloadImages() {
  const outputDirPath = path.join(__dirname, config.outputFolder);

  // 1. Create the output folder if it doesn't exist.
  try {
    await fs.mkdir(outputDirPath, { recursive: true });
    console.log(`✅ Output folder created at: ${outputDirPath}`);
  } catch (error) {
    console.error(`❌ Error creating directory: ${error.message}`);
    return; // Stop if we can't create the folder.
  }

  let currentPage = config.startPage;
  
  // 2. Loop indefinitely until a download fails (e.g., 404 Not Found).
  while (true) {
    // Format the page number with leading zeros (e.g., 1 -> '0001').
    const pageStr = currentPage.toString().padStart(config.pagePadding, '0');
    
    // Construct the full URL for the current page.
    const url = config.baseUrl.replace('{{page}}', pageStr);
    
    // Define the output file path.
    const fileName = `page-${pageStr}.jpg`;
    const filePath = path.join(outputDirPath, fileName);

    try {
      console.log(`Downloading: ${url}`);
      
      // 3. Make the GET request. 'arraybuffer' is crucial for binary files like images.
      const response = await axios.get(url, {
        responseType: 'arraybuffer',
        // Optional: Mimic browser headers to avoid being blocked.
        headers: {
            'Referer': 'https://www.cgccareerlibrary.com/flips/java/java_book.php',
            'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36'
        }
      });

      // 4. Save the image data to a file.
      await fs.writeFile(filePath, response.data);
      console.log(`✅ Saved: ${fileName}`);
      
      // Move to the next page.
      currentPage++;

    } catch (error) {
      // 5. Handle errors. If it's a 404, we've reached the end.
      if (error.response && error.response.status === 404) {
        console.log(`\n🎉 All available pages downloaded. Stopped at page ${currentPage} (Not Found).`);
      } else {
        console.error(`\n❌ An error occurred while downloading page ${currentPage}: ${error.message}`);
      }
      // Stop the loop on any error.
      break; 
    }
  }
}

// Run the script.
downloadImages();