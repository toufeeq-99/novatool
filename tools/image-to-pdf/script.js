/* =========================================
   NovaTools - Image to PDF
========================================= */

const imageInput = document.getElementById("imageFiles");
const imageList = document.getElementById("imageList");
const fileCount = document.getElementById("fileCount");

const convertBtn = document.getElementById("convertBtn");
const clearBtn = document.getElementById("clearBtn");

const status = document.getElementById("status");

const downloadArea = document.getElementById("downloadArea");
const downloadBtn = document.getElementById("downloadBtn");


let selectedImages = [];
let pdfURL = null;


/* =========================================
   IMAGE SELECT
========================================= */

imageInput.addEventListener("change", function () {

    const newImages = Array.from(imageInput.files);

    selectedImages = [
        ...selectedImages,
        ...newImages
    ];

    /* Remove duplicate files */

    selectedImages = selectedImages.filter(
        (file, index, self) =>
            index === self.findIndex(
                f =>
                    f.name === file.name &&
                    f.size === file.size &&
                    f.lastModified === file.lastModified
            )
    );

    updateImageList();

});


/* =========================================
   SHOW IMAGE LIST
========================================= */

function updateImageList() {

    imageList.innerHTML = "";

    if (selectedImages.length === 0) {

        imageList.innerHTML = `
            <div class="empty-state">
                <span>🖼️</span>
                <p>No images selected yet.</p>
            </div>
        `;

        fileCount.textContent = "0 files";

        convertBtn.disabled = true;

        return;
    }


    fileCount.textContent =
        selectedImages.length +
        (selectedImages.length === 1
            ? " file"
            : " files");


    selectedImages.forEach(function (file, index) {

        const reader = new FileReader();

        reader.onload = function (event) {

            const item = document.createElement("div");

            item.className = "image-item";

            item.innerHTML = `

                <div class="image-preview">

                    <img
                        src="${event.target.result}"
                        alt="${escapeHTML(file.name)}"
                    >

                </div>

                <div class="image-info">

                    <div class="image-number">
                        ${index + 1}
                    </div>

                    <div class="image-details">

                        <strong>
                            ${escapeHTML(file.name)}
                        </strong>

                        <span>
                            ${formatFileSize(file.size)}
                        </span>

                    </div>

                    <button
                        type="button"
                        class="remove-image"
                        data-index="${index}"
                    >
                        ✕
                    </button>

                </div>
            `;


            imageList.appendChild(item);


            item
                .querySelector(".remove-image")
                .addEventListener("click", function () {

                    const removeIndex =
                        Number(this.dataset.index);

                    selectedImages.splice(
                        removeIndex,
                        1
                    );

                    updateImageList();

                    status.textContent =
                        "Image removed.";

                });

        };

        reader.readAsDataURL(file);

    });


    convertBtn.disabled = false;

    status.textContent =
        "✅ Images are ready to convert.";

}


/* =========================================
   FILE SIZE
========================================= */

function formatFileSize(bytes) {

    if (bytes === 0) {
        return "0 Bytes";
    }

    const units = [
        "Bytes",
        "KB",
        "MB",
        "GB"
    ];

    const i = Math.floor(
        Math.log(bytes) / Math.log(1024)
    );

    return (
        parseFloat(
            (
                bytes /
                Math.pow(1024, i)
            ).toFixed(2)
        ) +
        " " +
        units[i]
    );

}


/* =========================================
   SECURITY
========================================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


/* =========================================
   CONVERT IMAGE → PDF
========================================= */

convertBtn.addEventListener(
    "click",
    async function () {

        if (selectedImages.length === 0) {

            status.textContent =
                "⚠️ Please select at least one image.";

            return;
        }


        convertBtn.disabled = true;
        clearBtn.disabled = true;

        downloadArea.style.display = "none";


        status.textContent =
            "⏳ Creating PDF...";


        try {

            const pdfDoc =
                await PDFLib.PDFDocument.create();


            for (
                let i = 0;
                i < selectedImages.length;
                i++
            ) {

                const imageFile =
                    selectedImages[i];


                status.textContent =
                    `⏳ Processing image ${i + 1} of ${selectedImages.length}...`;


                const imageBytes =
                    await imageFile.arrayBuffer();


                let image;


                /* JPG / JPEG */

                if (
                    imageFile.type === "image/jpeg" ||
                    imageFile.type === "image/jpg"
                ) {

                    image =
                        await pdfDoc.embedJpg(
                            imageBytes
                        );

                }


                /* PNG */

                else if (
                    imageFile.type === "image/png"
                ) {

                    image =
                        await pdfDoc.embedPng(
                            imageBytes
                        );

                }


                else {

                    throw new Error(
                        "Unsupported image format."
                    );

                }


                const imageWidth =
                    image.width;

                const imageHeight =
                    image.height;


                /* A4 maximum size */

                const maxWidth = 595;
                const maxHeight = 842;


                const scale =
                    Math.min(
                        maxWidth / imageWidth,
                        maxHeight / imageHeight,
                        1
                    );


                const width =
                    imageWidth * scale;

                const height =
                    imageHeight * scale;


                const page =
                    pdfDoc.addPage([
                        width,
                        height
                    ]);


                page.drawImage(
                    image,
                    {
                        x: 0,
                        y: 0,
                        width: width,
                        height: height
                    }
                );

            }


            /* Save PDF */

            status.textContent =
                "⏳ Preparing your PDF...";


            const pdfBytes =
                await pdfDoc.save();


            /* Create PDF file */

            const blob =
                new Blob(
                    [pdfBytes],
                    {
                        type: "application/pdf"
                    }
                );


            /* Create download URL */

            if (pdfURL) {

                URL.revokeObjectURL(pdfURL);

            }

            pdfURL =
                URL.createObjectURL(blob);


            /* Show download button */

            downloadArea.style.display =
                "block";


            status.textContent =
                "✅ PDF created successfully!";


        }

        catch (error) {

            console.error(
                "Image to PDF Error:",
                error
            );


            status.textContent =
                "❌ Could not create PDF. Please try again.";

        }


        convertBtn.disabled =
            selectedImages.length === 0;

        clearBtn.disabled = false;

    }
);


/* =========================================
   DOWNLOAD PDF
========================================= */

downloadBtn.addEventListener(
    "click",
    function () {

        if (!pdfURL) {

            status.textContent =
                "⚠️ Please create the PDF first.";

            return;
        }


        const link =
            document.createElement("a");


        link.href = pdfURL;

        link.download =
            "NovaTools-Images.pdf";


        document.body.appendChild(link);

        link.click();

        link.remove();


        status.textContent =
            "⬇️ PDF download started.";

    }
);


/* =========================================
   CLEAR ALL
========================================= */

clearBtn.addEventListener(
    "click",
    function () {

        selectedImages = [];

        imageInput.value = "";

        imageList.innerHTML = `
            <div class="empty-state">

                <span>🖼️</span>

                <p>
                    No images selected yet.
                </p>

            </div>
        `;

        fileCount.textContent =
            "0 files";

        convertBtn.disabled = true;

        downloadArea.style.display =
            "none";

        status.textContent = "";

        if (pdfURL) {

            URL.revokeObjectURL(pdfURL);

            pdfURL = null;

        }

    }
);


/* =========================================
   INITIAL STATE
========================================= */

downloadArea.style.display = "none";

updateImageList();


console.log(
    "🚀 NovaTools Image to PDF loaded successfully."
);

