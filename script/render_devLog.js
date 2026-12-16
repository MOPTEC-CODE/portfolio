let logData = null;
let manifestData = null;

let typePanel = document.getElementById("typePanel");
let yearPanel = document.getElementById("yearPanel");
let monthPanel = document.getElementById("monthPanel");
let logArea = document.getElementById("log-area");
const BUTTONS = document.querySelectorAll(".devlog-control .custom-button");
const TYPE_BUTTONS = document.querySelectorAll(".type .custom-button");
const YEAR_BUTTONS = document.querySelectorAll(".year .custom-button");
const MONTH_BUTTONS = document.querySelectorAll(".month .custom-button");
let clickedButtonId = "";
// URL has a #id path
let specifiedPath = false;

// What state the menu is in
const STATE = Object.freeze({
    TYPE: Object.freeze({
        GAME: "game",
        WEB: "web"
    }),

    YEAR: Object.freeze({
        2025: "year-2025",
        2026: "year-2026",
        2027: "year-2027"
    }),

    MONTH: Object.freeze({
        JANUARY: "month-01",
        FEBRUARY: "month-02",
        MARCH: "month-03",
        APRIL: "month-04",
        MAY: "month-05",
        JUNE: "month-06",
        JULY: "month-07",
        AUGUST: "month-08",
        SEPTEMBER: "month-09",
        OCTOBER: "month-10",
        NOVEMBER: "month-11",
        DECEMBER: "month-12"
    })
});

let data = {
    type: undefined,
    year: undefined,
    month: undefined
}

// data = handle_shareLink();



// Initalize to Type aka web/game
let currentState = STATE.TYPE;

function initalize_devlogControl()
{
    BUTTONS.forEach(button =>
    {
        button.addEventListener("click", (event) =>
        {
            clickedButtonId = event.currentTarget.id;
            handle_devlogMenu();
        });
    });
    YEAR_BUTTONS.forEach(button => 
    {
        button.disabled = true;
    });
    MONTH_BUTTONS.forEach(button => 
    {
        button.disabled = true;
    });
    if (!specifiedPath)
    {
        yearPanel.classList.toggle("disabled");
        monthPanel.classList.toggle("disabled");
    }
}

function handle_devlogMenu()
{
    switch (currentState)
    {
        case STATE.TYPE:
            // Click a type button
            if (Object.values(STATE.TYPE).includes(clickedButtonId))
            {
                //Set type for data
                data.type = clickedButtonId;
                // Remove disabled status of year panel
                yearPanel.classList.remove("disabled");
                // Set type button to selected 
                document.getElementById(clickedButtonId).classList.add("button-selected");
                // Set menu state to select year
                currentState = STATE.YEAR;

                YEAR_BUTTONS.forEach(button => 
                {
                    button.disabled = false;
                });
            }
            break;
        case STATE.YEAR:
            // Click a year button
            handle_yearClick();
            break;
        case STATE.MONTH:
            // Click year - go back
            handle_yearClick();
            // Empty log area
            logArea.replaceChildren();
            MONTH_BUTTONS.forEach(button =>
            {
                button.classList.remove("button-selected");
            })
            // Click a month
            if (Object.values(STATE.MONTH).includes(clickedButtonId))
            {
                MONTH_BUTTONS.forEach(button =>
                {
                    button.classList.remove("button-selected");
                })
                // set month for data
                data.month = clickedButtonId;
                // add selected class
                document.getElementById(clickedButtonId).classList.add("button-selected");
            }

            let path = set_filePath();
            if (path) { 
                initalize_data(path); 
            }
            break;
    }
}

function handle_yearClick()
{
    if (Object.values(STATE.YEAR).includes(clickedButtonId))
    {
        YEAR_BUTTONS.forEach(button =>
        {
            button.classList.remove("button-selected");
        })
        // set year for data
        data.year = clickedButtonId;
        data.month = undefined;
        // set menu state to month
        currentState = STATE.MONTH;
        // Remove disabled status
        monthPanel.classList.remove("disabled");
        // add selected class
        document.getElementById(clickedButtonId).classList.add("button-selected");
        let currentYearInt = 0;
        switch (data.year)
        {
            case "year-2025":
                currentYearInt = 0;
                break;
            case "year-2026":
                currentYearInt = 1;
                break;
            case "year-2027":
                currentYearInt = 2;
                break;
        }
        // Display months from Manifest
        MONTH_BUTTONS.forEach(button =>
        {
            let cleanedName = button.id.replace("month-", "");

            if (manifestData.game[currentYearInt].month.includes(cleanedName))
            {
                button.classList.remove("disabled");
                button.disabled = false;
            }
            else
            {
                button.classList.add("disabled");
                button.disabled = true;
            }
        });
    }
}

// Combines data parameters to make filepath
function set_filePath()
{
    let basePath = "../json/";

    let yearCleaned = "";
    if (data.year)
    {
        yearCleaned = data.year.replace("year-", "");
    }
    let monthCleaned = "";
    if (data.month)
    {
        monthCleaned = data.month.replace("month-", "");
    }
    if (data.month && data.year)
    {
        // handle_url();
        return newPath = basePath + data.type + "/" + yearCleaned + "/" + monthCleaned + ".json";
    }
    else
    {
        return undefined;
    }
    
}

// Render section for commentary
function render_commentarySection(project)
{
    if (project.text.length === 0)
    {
        return undefined;
    };
    let commentaryHeading = create_element("h3", undefined, undefined, project.heading);
    let commentarySection = create_element("section", ["commentary", "silver"]);
    commentarySection.append(commentaryHeading);
    let commentaryText = create_element("div", "prose");
    for (let i = 0; i < project.text.length; i++)
    {
        let paragraph = create_element("p", undefined, undefined, project.text[i]);
        commentaryText.append(paragraph);
    }

    commentarySection.append(commentaryText);
    return commentarySection;
}
// Render section for image gallery
function render_imagesSection(project)
{
    let imagesHeading = create_element("h3", undefined, undefined, project.heading);
    let imagesSection = create_element("section", ["images", "silver"]);

    imagesSection.append(imagesHeading);

    let imagesGallery = create_element("div", "gallery");

    if (project.entries)
    {
        for (let i = 0; i < project.entries.length; i++)
        {
            let image = create_element("img");
            let imageWrapper = create_element("a", "image-wrapper");
            imageWrapper.setAttribute("href", project.entries[i].path);
            imageWrapper.setAttribute("target", "_none");
            imageWrapper.append(image);
            image.setAttribute("src", project.entries[i].path);
            image.setAttribute("alt", "Thumbnail of game screenshot");
            imagesGallery.append(imageWrapper);
        }
    }

    imagesSection.append(imagesGallery);
    return imagesSection;
}

// Render section that lists changes/updates
function render_changesSection(project)
{
    let changesSection = create_element("section", ["changes", "silver"]);
    let changesHeading = create_element("h3", undefined, undefined, project.heading);
    changesSection.append(changesHeading);

    // Higher level section - Game Logic, Graphics, Enemies, Environment
    for (let i = 0; i < project.sections.length; i++)
    {
        let hasChanges = false;

        // Check whether any lower-level sections contain changes
        for (let j = 0; j < project.sections[i].sections.length; j++)
        {
            if (project.sections[i].sections[j].changes.length > 0)
            {
                hasChanges = true;
                break;
            }
        }
        // Skip section if empty
        if (!hasChanges)
        {
            continue;
        }

        let changesSectionSection = create_element("section", "higher-section");
        let changesSectionHeading = create_element("h4", undefined, undefined, project.sections[i].heading);
        changesSectionSection.append(changesSectionHeading);

        // Lowest level section
        for (let j = 0; j < project.sections[i].sections.length; j++)
        {
            if (project.sections[i].sections[j].changes.length === 0)
            {
                continue;
            }

            let changesSectionSectionHeading = create_element("h5", undefined, undefined, project.sections[i].sections[j].heading);
            let changesSectionSectionSection = create_element("section", "lower-section");
            let changesSectionSectionSectionList = create_element("ul");

            // Changes list - specific changes listed
            for (let k = 0; k < project.sections[i].sections[j].changes.length; k++)
            {
                let changesSectionSectionSectionListEntry = create_element("li", undefined, undefined, project.sections[i].sections[j].changes[k]);
                changesSectionSectionSectionList.append(changesSectionSectionSectionListEntry);
            }

            changesSectionSectionSection.append(changesSectionSectionHeading);
            changesSectionSectionSection.append(changesSectionSectionSectionList);
            changesSectionSection.append(changesSectionSectionSection);
        }

        changesSection.append(changesSectionSection);
    }

    return changesSection;
}

// Render dev log
function render_log()
{
    // Clear previous month's entries
    logArea.replaceChildren();

    // Game Projects
    for (let i = 0; i < logData.projects.length; i++)
    {
        let projectSection = create_element("section", ["panel", "log"]);
        let orb = create_element("div", "orb");
        let headingGroup = create_element("div", "heading-group");
        let projectHeading = create_element("h2", undefined, undefined, logData.projects[i].heading);

        headingGroup.append(orb);
        headingGroup.append(projectHeading);
        projectSection.append(headingGroup);

        // Commentary - Images - Changes
        for (let j = 0; j < logData.projects[i].sections.length; j++)
        {
            let section = logData.projects[i].sections[j];

            switch (section.id)
            {
                case "commentary":
                    if (section.text && section.text.length > 0)
                    {
                        projectSection.append(render_commentarySection(section));
                    }
                    break;

                case "images":
                    if (section.entries && section.entries.length > 0)
                    {
                        projectSection.append(render_imagesSection(section));
                    }
                    break;

                case "changes":
                    if (section.sections && section.sections.length > 0)
                    {
                        projectSection.append(render_changesSection(section));
                    }
                    break;
            }
        }

        logArea.append(projectSection);
    }
}

async function initalize_data(_filePath)
{
    try
    {
        let response = await fetch(_filePath);
        logData = await response.json();
        render_log();
    }
    catch (error)
    {
        console.log("Error loading JSON:", error);
    }
}

async function initalize_manifest(_manifestFilePath)
{
    try
    {
        let response = await fetch(_manifestFilePath)
        manifestData = await response.json();
        manifest_change();
    }
    catch (error)
    {
        console.log("Error loading manifest JSON:", error);
    }
}

function manifest_change()
{
    for (let i = 0; i < manifestData.game.length; i++)
    {

    }
}

// creates data variable based on initial URL
// function handle_shareLink()
// {
//     let params = new URLSearchParams(window.location.search);

//     data = {
//         type: params.get("type"),
//         year: params.get("year"),
//         month: params.get("month")
//     };
//     if (params.size > 0)
//     {
//         console.log(data);
//         currentState = STATE.MONTH;
//         handle_devlogMenu();
//     }
//     else
//     {
//         console.log("No params");
//     }
// }

// Gets URL of data variable
function handle_url()
{
    let params = new URLSearchParams(data);
    let url = `${window.location.pathname}?${params.toString()}`;
}

initalize_manifest("./json/manifest.json");
// handle_shareLink();
initalize_devlogControl();
handle_devlogMenu();