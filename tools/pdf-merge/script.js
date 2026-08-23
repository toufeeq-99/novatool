/* =========================================
   NovaTools - PDF Merge
   JavaScript
========================================= */


/* =========================================
   ELEMENTS
========================================= */

const pdfInput = document.getElementById("pdfFiles");
const fileList = document.getElementById("fileList");
const fileCount = document.getElementById("fileCount");

const mergeBtn = document.getElementById("mergeBtn");
const clearBtn = document.getElementById("clearBtn");

const status = document.getElementById("status");


/* =========================================
   SELECTED FILES
========================================= */

let selectedFiles = [];


/* =========================================
   PDF FILE SELECTION
========================================= */

pdfInput.addEventListener("change", function () {

    const newFiles = Array.from(pdfInput.files);

    selectedFiles = [
        ...selectedFiles,
        ...newFiles
    ];

    /* Remove duplicate files */

    selectedFiles = selectedFiles.filter(
        (file, index, self) =>
            index === self.findIndex(
                f =>
                    f.name === file.name &&
                    f.size === file.size &&
                    f.lastModified === file.lastModified
            )
    );

    updateFileList();

});


/* =========================================
   UPDATE FILE LIST
========================================= */

function updateFileList() {

    fileList.innerHTML = "";


    /* No files */

    if (selectedFiles.length === 0) {

        fileList.innerHTML = `
            <div class="empty-state">
                <span>📄</span>
                <p>No PDF files selected yet.</p>
            </div>
        `;

        fileCount.textContent = "0 files";

        mergeBtn.disabled = true;

        return;
    }


    /* File count */

    fileCount.textContent =
        selectedFiles.length +
        (selectedFiles.length === 1 ? " file" : " files");


    /* Create file items */

    selectedFiles.forEach(function (file, index) {

        const item =
            document.createElement("div");

        item.className = "file-item";


        item.innerHTML = `
            <span class="file-icon">📄</span>

            <span class="file-name">
                ${index + 1}. ${escapeHTML(file.name)}
            </span>

            <button
                class="remove-file"
                data-index="${index}"
                type="button"
            >
                ✕
            </button>
        `;


        fileList.appendChild(item);

    });


    /* Add remove events */

    document
        .querySelectorAll(".remove-file")
        .forEach(function (button) {

            button.addEventListener(
                "click",
                function () {

                    const index =
                        Number(this.dataset.index);

                    selectedFiles.splice(index, 1);

                    updateFileList();

                    status.textContent =
                        selectedFiles.length > 0
                            ? "File removed."
                            : "";

                }
            );

        });


    /* Enable / Disable Merge */

    mergeBtn.disabled =
        selectedFiles.length < 2;


    /* Status */

    if (selectedFiles.length === 1) {

        status.textContent =
            "Select at least one more PDF to merge.";

    } else if (selectedFiles.length >= 2) {

        status.textContent =
            "✅ Ready to merge your PDF files.";

    }

}


/* =========================================
   ESCAPE HTML
   ========================================= */

function escapeHTML(text) {

    const div =
        document.createElement("div");

    div.textContent = text;

    return div.innerHTML;

}


/* =========================================
   MERGE PDFs
========================================= */

mergeBtn.addEventListener(
    "click",
    async function () {


        if (selectedFiles.length < 2) {

            status.textContent =
                "⚠️ Please select at least 2 PDF files.";

            return;
        }


        /* Disable buttons */

        mergeBtn.disabled = true;
        clearBtn.disabled = true;


        status.textContent =
            "⏳ Merging PDF files...";


        try {

            /* Create new PDF */

            const mergedPdf =
                await PDFLib.PDFDocument.create();


            /* Process every PDF */

            for (
                let i = 0;
                i < selectedFiles.length;
                i++
            ) {

                const file =
                    selectedFiles[i];


                status.textContent =
                    `⏳ Processing PDF ${i + 1} of ${selectedFiles.length}...`;


                const arrayBuffer =
                    await file.arrayBuffer();


                const pdf =
                    await PDFLib.PDFDocument.load(
                        arrayBuffer
                    );


                /* Copy pages */

                const pages =
                    await mergedPdf.copyPages(
                        pdf,
                        pdf.getPageIndices()
                    );


                pages.forEach(function (page) {

                    mergedPdf.addPage(page);

                });

            }


            /* Save merged PDF */

            status.textContent =
                "⏳ Preparing your merged PDF...";


            const mergedBytes =
                await mergedPdf.save();


            /* Create Blob */

            const blob =
                new Blob(
                    [mergedBytes],
                    {
                        type: "application/pdf"
                    }
                );


            /* Create download URL */

            const downloadURL =
                URL.createObjectURL(blob);


            /* Create download link */

            const link =
                document.createElement("a");

            link.href = downloadURL;

            link.download =
                "NovaTools-Merged.pdf";


            document.body.appendChild(link);

            link.click();

            link.remove();


            /* Release memory */

            setTimeout(function () {

                URL.revokeObjectURL(downloadURL);

            }, 1000);


            /* Success */

            status.textContent =
                "✅ PDFs merged successfully! Download started.";


        } catch (error) {

            console.error(
                "PDF Merge Error:",
                error
            );


            status.textContent =
                "❌ Could not merge the PDFs. Please check your files and try again.";

        }


        /* Enable buttons */

        mergeBtn.disabled =
            selectedFiles.length < 2;

        clearBtn.disabled = false;

    }
);


/* =========================================
   CLEAR ALL
========================================= */

clearBtn.addEventListener(
    "click",
    function () {

        selectedFiles = [];

        pdfInput.value = "";

        updateFileList();

        status.textContent = "";

    }
);


/* =========================================
   INITIAL STATE
========================================= */

updateFileList();


console.log(
    "🚀 NovaTools PDF Merge loaded successfully."
);