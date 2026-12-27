/** The "How this page works" guide behind the info button in the admin header. */

/** Pieces of the small example screens. `hot` marks what to click or fill in. */
export type Piece =
  | { t: "button"; label: string; hot?: boolean; danger?: boolean }
  | { t: "field"; label: string; value: string; hot?: boolean }
  | { t: "table"; head: string[]; rows: string[][] }
  /** one row per page; letters = ticked boxes (v, c, e, d) */
  | { t: "ticks"; rows: [page: string, on: string][] }
  | { t: "switch"; label: string; on: boolean; hot?: boolean }
  | { t: "upload"; label: string }
  | { t: "website"; title: string; text: string }
  | { t: "done"; text: string }

export type Guide = {
  title: string
  /** what the page is for */
  about: string
  steps: string[]
  /** each button or area and what it does */
  parts: [name: string, does: string][]
  tips: string[]
  example: { goal: string; steps: { text: string; screen: Piece[] }[] }
}

const button = (label: string, hot = true): Piece => ({ t: "button", label, hot })
const field = (label: string, value: string, hot = true): Piece => ({ t: "field", label, value, hot })
const done = (text: string): Piece => ({ t: "done", text })

const publicationList = (title: string, one: string, about: string): Guide => ({
  title,
  about,
  steps: [
    `Click “Add ${one}” at the top right to write a new one.`,
    "To find an old one, type a word in “Search headline” or use the category and status filters.",
    "Use the Published switch in the list to show or hide an item on the website.",
    "Click the three dots at the end of a row for Quick edit, Full edit, View on site and Delete.",
  ],
  parts: [
    ["Published switch", "On: visitors can see it. Off: it stays here as a draft and nothing is deleted."],
    ["Quick edit", "Change the headline, category, date or published state without leaving the list."],
    ["Full edit", "Open the full form to change the text, cover picture or PDF."],
    ["View on site", "Open the item on the website in a new tab."],
    ["Delete", "Remove it for good, along with its uploaded pictures and PDF. This cannot be undone."],
  ],
  tips: ["Not sure about deleting? Switch Published off instead. You can switch it on again at any time."],
  example: {
    goal: "Hide an item from the website for now, without deleting it",
    steps: [
      { text: "Search for a word from its headline.", screen: [field("Search headline…", "GST")] },
      {
        text: "Find the item in the list. The Published switch is on, so visitors can see it.",
        screen: [{ t: "table", head: ["Headline", "Date"], rows: [["GST changes explained", "12 Dec 2026"]] }, { t: "switch", label: "Published", on: true }],
      },
      { text: "Click the switch to turn it off.", screen: [{ t: "switch", label: "Published", on: false, hot: true }] },
      { text: "The item is hidden from the website and still safe in this list.", screen: [done("Hidden from visitors")] },
    ],
  },
})

const GUIDES: [path: RegExp, guide: Guide][] = [
  [/^\/admin$/, {
    title: "Dashboard",
    about: "A quick summary of the admin panel. Nothing is changed here; it only shows information and takes you to other pages.",
    steps: [
      "Look at the boxes at the top for the main numbers.",
      "Click a box to open the page behind it.",
      "Read “Recent activity” to see the latest changes and who made them.",
      "Check “Your access” to see your role.",
      "Use the left menu to go to the page you want to work on.",
    ],
    parts: [
      ["Active admins", "How many people can sign in to this panel. Opens Admin Users."],
      ["Roles", "How many roles exist. Opens Roles & Access."],
      ["Open sessions", "How many sign-ins are active right now, across all devices."],
      ["Failed sign-ins (24h)", "Wrong password attempts in the last 24 hours. Opens the Audit Log."],
      ["View all", "Opens the full Audit Log."],
    ],
    tips: ["You only see the boxes your role allows.", "Many failed sign-ins? Open the Audit Log to see which email was tried."],
    example: {
      goal: "Check who changed something today",
      steps: [
        { text: "Open the Dashboard and look at Recent activity.", screen: [{ t: "table", head: ["Action", "Who"], rows: [["Edited in Insights", "editor@example.com"], ["Signed in", "admin@example.com"]] }] },
        { text: "Click “View all” for the full list.", screen: [button("View all")] },
        { text: "The Audit Log opens with every action, person and time.", screen: [done("Audit Log opened")] },
      ],
    },
  }],

  [/^\/admin\/navigation\/content\//, {
    title: "Service page content",
    about: "Edit everything visitors read on one service page: title, summary, sections, questions and how it looks on Google.",
    steps: [
      "Check the page title, group and short summary at the top.",
      "In “What is included”, write one point per line. Each line becomes a tick on the page.",
      "Under “Page sections”, click a section name and write its text. A green dot means the section has content.",
      "Add common questions with “Add question”.",
      "Check “Preview on Google”. Leave the search boxes empty to have them made automatically.",
      "Make sure Published is on, then click “Save page”.",
      "Click “View on site” to check the result.",
    ],
    parts: [
      ["Page address", "The web address of the page. It is fixed once the page is published."],
      ["Overview picture", "An optional picture for the page."],
      ["Published", "On: the page is live. Off: it is a draft and its menu link opens Contact Us."],
      ["Save page", "Saves all your changes. Nothing changes on the website before this."],
      ["Delete page", "Removes the page and its images for good."],
    ],
    tips: [
      "A yellow “Starter text” note means the text was made automatically. Read it, correct it and save.",
      "Leaving the page without saving loses your changes.",
    ],
    example: {
      goal: "Update the summary of a service page",
      steps: [
        { text: "Change the text in “Short summary”.", screen: [field("Page title", "Trademark Registration", false), field("Short summary", "Protect your brand name and logo.")] },
        { text: "Click a section and update its text.", screen: [button("Overview"), field("Section heading", "Overview")] },
        { text: "Keep Published on and save.", screen: [{ t: "switch", label: "Published", on: true }, button("Save page")] },
        { text: "Click “View on site”. Visitors now see the new text.", screen: [{ t: "website", title: "Trademark Registration", text: "Protect your brand name and logo." }] },
      ],
    },
  }],

  [/^\/admin\/navigation/, {
    title: "Menus & Pages",
    about: "Controls the dropdown menus in the website header, and opens the page behind each link so you can edit it.",
    steps: [
      "Under “1. Header menus”, click the menu you want to change.",
      "Under “2. Categories”, click a category on the left.",
      "Under “3. Links”, change the link name, or choose the page it opens.",
      "To add links, click “Add one link”, or paste many names in the box, one per line.",
      "Use the arrows to change the order.",
      "Click “Save menu” at the bottom. The website header updates right away.",
      "To edit the page behind a link, click “Page content” next to it.",
    ],
    parts: [
      ["Add menu", "Adds a new item to the website header (up to 8)."],
      ["Add category", "Adds a new group on the left side of the dropdown."],
      ["Page content", "Opens the editor for that service page. Save the menu first."],
      ["Arrows", "Move an item earlier or later."],
      ["Bin icon", "Removes a menu, category or link from the header. It takes effect when you save."],
      ["Not saved yet / Saved", "Shows whether your changes are on the website."],
    ],
    tips: [
      "Made a mistake? Reload the page before saving and nothing changes.",
      "A yellow box above the Save button lists what must be fixed first.",
    ],
    example: {
      goal: "Add a new link to a header menu",
      steps: [
        { text: "Choose the menu, then the category.", screen: [button("Services"), button("Intellectual Property")] },
        { text: "Click “Add one link”.", screen: [button("Add one link")] },
        { text: "Type the name people will read and choose the page it opens.", screen: [field("Link name", "Trademark Renewal"), field("Page this link opens", "Contact Us")] },
        { text: "Click “Save menu”.", screen: [button("Save menu")] },
        { text: "The link is now in the website header.", screen: [{ t: "website", title: "Intellectual Property", text: "Trademark Registration · Trademark Renewal" }] },
      ],
    },
  }],

  [/^\/admin\/careers\/.+/, {
    title: "Job form",
    about: "Write or change one job opening for the Careers page on the website.",
    steps: [
      "Write the job title and location.",
      "Choose the type and the number of openings.",
      "Write key skills, separated with commas.",
      "Write a short summary. It is shown on the job card.",
      "Write the full job description: responsibilities, requirements and benefits.",
      "Keep “Open for applications” on to show the job on the website.",
      "Click “Create job”, or “Save changes” for an existing job.",
    ],
    parts: [
      ["Open for applications", "On: people can see the job and apply. Off: the job is hidden from the website."],
      ["Icon", "The small picture shown on the job card."],
      ["Cancel", "Goes back to the list without saving."],
      ["Delete job", "Removes the job and its images for good."],
    ],
    tips: ["When a position is filled, switch “Open for applications” off instead of deleting. You can use the job again later."],
    example: {
      goal: "Add a new job opening",
      steps: [
        { text: "Fill in the main details.", screen: [field("Job title", "Compliance Executive"), field("Location", "New Delhi")] },
        { text: "Add the skills and a summary.", screen: [field("Key skills", "GST, ROC filings, MS Office"), field("Short summary", "Handle monthly filings for clients.")] },
        { text: "Keep the job open, then create it.", screen: [{ t: "switch", label: "Open for applications", on: true }, button("Create job")] },
        { text: "The job appears on the Careers page.", screen: [{ t: "website", title: "Compliance Executive", text: "New Delhi · Full-time · 1 opening" }] },
      ],
    },
  }],

  [/^\/admin\/careers$/, {
    title: "Careers",
    about: "The list of job openings shown on the website’s Careers page.",
    steps: [
      "Click “Add job” to create a new opening.",
      "Click “Edit” next to a job to change it.",
      "To stop applications, open the job, switch “Open for applications” off and save.",
      "To read applications, open Enquiries and choose the Career type.",
    ],
    parts: [
      ["Open", "The job is on the website and people can apply."],
      ["Hidden", "The job is saved here but not shown on the website."],
      ["Add job", "Opens an empty job form."],
      ["Edit", "Opens the job so you can change, hide or delete it."],
    ],
    tips: ["If there are no open jobs, the Careers page tells visitors there are no openings."],
    example: {
      goal: "Close a job after the position is filled",
      steps: [
        { text: "Click “Edit” next to the job.", screen: [{ t: "table", head: ["Title", "Status"], rows: [["Compliance Executive", "Open"]] }, button("Edit")] },
        { text: "Switch off “Open for applications” and save.", screen: [{ t: "switch", label: "Open for applications", on: false, hot: true }, button("Save changes")] },
        { text: "The list now shows the job as Hidden.", screen: [{ t: "table", head: ["Title", "Status"], rows: [["Compliance Executive", "Hidden"]] }] },
      ],
    },
  }],

  [/^\/admin\/media/, {
    title: "Media",
    about: "The photo gallery shown on the website’s Media page.",
    steps: [
      "Drag photos into the box at the top, or click “Choose files”. You can add many at once.",
      "Wait until the upload reaches 100%.",
      "Click the title or caption under a photo and type. It saves when you click outside the box.",
      "Drag a photo to a new place, then click “Save order”. The small arrows also move it and save by themselves.",
      "Use Hide, Replace or the bin icon under a photo when needed.",
    ],
    parts: [
      ["Hide / Show", "Takes a photo off the website, or puts it back, without deleting it."],
      ["Replace", "Swaps the picture and keeps its title, caption and place."],
      ["Save order", "Appears after you drag a photo. The new order is not saved until you click it."],
      ["Bin icon", "Deletes the photo for good."],
    ],
    tips: ["Use JPG, PNG, WebP or GIF. Large photos are made smaller for you.", "The first photo here is the first one on the website."],
    example: {
      goal: "Add an event photo",
      steps: [
        { text: "Drop the photo in the box, or choose it from your computer.", screen: [{ t: "upload", label: "Drop photos here" }, button("Choose files")] },
        { text: "Give it a clear title and a caption.", screen: [field("Title", "Annual client meet"), field("Caption (optional)", "Our team with clients in New Delhi")] },
        { text: "Click outside the box to save.", screen: [done("Title saved")] },
        { text: "The photo is on the Media page.", screen: [{ t: "website", title: "Annual client meet", text: "Our team with clients in New Delhi" }] },
      ],
    },
  }],

  [/^\/admin\/insights\/categories/, {
    title: "Categories",
    about: "The topics used to group articles, newsletters and e-books.",
    steps: [
      "Type a name under “New category” and click “Add category”.",
      "Click the pencil to rename a category. Everything filed under it is updated too.",
      "Click the bin to delete a category.",
      "When you write an article, choose one of these categories in the form.",
    ],
    parts: [
      ["Items", "How many articles, newsletters and e-books use this category."],
      ["Pencil icon", "Rename the category."],
      ["Bin icon", "Delete the category. Its items stay on the website without a category."],
    ],
    tips: ["Keep names short and few, so visitors can find a topic quickly."],
    example: {
      goal: "Add a category and use it",
      steps: [
        { text: "Type the name and click “Add category”.", screen: [field("New category", "Corporate Law"), button("Add category")] },
        { text: "It appears in the list with 0 items.", screen: [{ t: "table", head: ["Name", "Items"], rows: [["Corporate Law", "0"]] }] },
        { text: "Open an article, choose the category and click “Update”.", screen: [field("Category", "Corporate Law"), button("Update")] },
      ],
    },
  }],

  [/^\/admin\/insights\/articles$/, publicationList("Articles", "article", "All articles on the website’s Aeon Insights page. Add new ones, or change, hide and delete old ones.")],
  [/^\/admin\/insights\/newsletters$/, publicationList("Newsletters", "newsletter", "All Aeon Express issues on the website, each with a cover picture and a PDF. The people who receive them are on the Subscribers page.")],
  [/^\/admin\/insights\/e-books$/, publicationList("E-Books", "e-book", "Guides that visitors can read or download from the website.")],
  [/^\/admin\/insights$/, publicationList("All Insights", "article", "Every article, newsletter and e-book in one list. There is one Add button for each kind.")],

  [/^\/admin\/insights\/.+/, {
    title: "Article, newsletter or e-book form",
    about: "Write or change one item for the website’s Aeon Insights page.",
    steps: [
      "Write a clear headline and a two-line summary. The summary is shown on the card.",
      "Write the content, or paste it from Word.",
      "Choose the category and the date of posting on the right.",
      "Click the cover box to add a picture.",
      "Attach a PDF if there is one: click “Choose a PDF” or drag it into the box.",
      "Switch Published on to show it to visitors, or off to keep it as a draft.",
      "Click the main button: “Publish”, “Save draft” or “Update”.",
    ],
    parts: [
      ["Type", "Article, newsletter or e-book. This decides which list it appears in."],
      ["Web address", "Leave it empty to make it from the headline."],
      ["Cover picture", "Wide (16:9) for articles and newsletters, tall (3:4) for e-books."],
      ["PDF", "The file visitors can download, up to 15 MB. Optional for articles."],
      ["New category", "Adds a category without leaving this form."],
      ["Delete", "Removes the item with its pictures and PDF for good."],
    ],
    tips: ["An uploaded picture or PDF is only kept after you save.", "Not finished? Switch Published off and save it as a draft."],
    example: {
      goal: "Publish a new article",
      steps: [
        { text: "Write the headline and summary.", screen: [field("Headline", "GST changes explained"), field("Two-line summary", "What the new rules mean for small businesses.")] },
        { text: "Choose a category and add a cover picture.", screen: [field("Category", "Taxation"), { t: "upload", label: "Click to add a picture" }] },
        { text: "Keep Published on and click the button.", screen: [{ t: "switch", label: "Published", on: true }, button("Publish article")] },
        { text: "The article is on the website.", screen: [{ t: "website", title: "GST changes explained", text: "What the new rules mean for small businesses." }] },
      ],
    },
  }],

  [/^\/admin\/enquiries/, {
    title: "Enquiries",
    about: "Every message people send from the website forms: contact, partner and career (with resumes).",
    steps: [
      "Look at the New, Contacted and Closed boxes. Click one to see only those.",
      "Choose a type, or search by name, email or mobile.",
      "Click “View” on a row to read the full message and contact details.",
      "Call or email the person.",
      "Click “Mark contacted”. When the work is finished, click “Mark closed”.",
    ],
    parts: [
      ["New", "Nobody has replied yet."],
      ["Contacted", "Someone has replied and the work is going on."],
      ["Closed", "Finished. Nothing more to do."],
      ["Open file", "Opens the resume sent with a job application."],
      ["Delete (erase data)", "Removes the person’s data for good. Use it when they ask for it."],
      ["Clear", "Removes the search and filters and shows everything again."],
    ],
    tips: [
      "Emails are partly hidden in the list to protect people. Opening a record shows the details and is noted in the Audit Log.",
      "Use this data only to answer the enquiry (DPDP Act).",
    ],
    example: {
      goal: "Reply to a new enquiry",
      steps: [
        { text: "Click the New box to see who is waiting.", screen: [{ t: "table", head: ["Name", "About", "Status"], rows: [["Sample Person", "Trademark Registration", "New"]] }] },
        { text: "Click “View” to read the message.", screen: [button("View"), field("Mobile", "98XXXXXX00", false), field("Message", "Please call me about a trademark.", false)] },
        { text: "Call the person, then mark the enquiry.", screen: [button("Mark contacted")] },
        { text: "Close it when the work is finished.", screen: [button("Mark closed"), done("Enquiry closed")] },
      ],
    },
  }],

  [/^\/admin\/newsletter/, {
    title: "Subscribers",
    about: "People who subscribed to Aeon Express on the website. This page keeps the list; it does not send emails.",
    steps: [
      "Look at the boxes for active, new and unsubscribed people.",
      "Search an email to find one person.",
      "Click “Export active (CSV)” to download everyone you may email. It opens in Excel.",
      "Use that file in your email tool to send the newsletter.",
      "Click “Unsubscribe” when a person asks to stop.",
    ],
    parts: [
      ["Active", "This person agreed to get the newsletter."],
      ["Unsubscribed", "Do not email this person."],
      ["Export active (CSV)", "Downloads the full email addresses of active people only."],
      ["Auto-delete", "The date after which the record is due to be removed."],
      ["Delete", "Removes the person and their consent record for good."],
    ],
    tips: ["Export a fresh list each time, so you never email someone who has left.", "Never share the list outside the company (DPDP Act)."],
    example: {
      goal: "Stop the newsletter for a person who asked",
      steps: [
        { text: "Search the person’s email.", screen: [field("Find an email", "person@example.com"), button("Search")] },
        { text: "Click “Unsubscribe” in their row.", screen: [{ t: "table", head: ["Email", "Status"], rows: [["pe••••@example.com", "Active"]] }, button("Unsubscribe")] },
        { text: "Confirm. They are left out of the next export.", screen: [{ t: "table", head: ["Email", "Status"], rows: [["pe••••@example.com", "Unsubscribed"]] }] },
      ],
    },
  }],

  [/^\/admin\/users/, {
    title: "Admin Users",
    about: "The people who can sign in to this panel. There is no public sign-up; accounts are made only here.",
    steps: [
      "First make sure the right role exists in Roles & Access.",
      "Click “Add admin”.",
      "Write the person’s name and email. The email is their login ID.",
      "Set a first password. The form shows when it is strong enough.",
      "Choose their role.",
      "If this one person needs more than the role gives, tick it under “Extra page access”.",
      "Click “Create admin” and give them the password privately.",
    ],
    parts: [
      ["Manage", "Opens a person to change their name, role, access or password."],
      ["Extra page access", "More access for this person only. Locked ticks come from their role."],
      ["Account is active", "Untick it to block the person’s sign-in at once."],
      ["Set password", "Gives them a new password. They are signed out everywhere and must choose their own next time."],
      ["Unlock now", "Appears when an account is locked after too many wrong passwords."],
      ["Super admin", "Full access to everything, including other admins. Give it to very few people."],
    ],
    tips: ["When someone leaves the company, untick “Account is active” the same day.", "You cannot change your own role or access. Another admin has to do it."],
    example: {
      goal: "Give a new content writer access",
      steps: [
        { text: "Click “Add admin”.", screen: [button("Add admin")] },
        { text: "Fill in their name and email.", screen: [field("Full name", "New Writer"), field("Email (their login ID)", "writer@example.com")] },
        { text: "Set a first password and choose the Editor role.", screen: [field("Password", "••••••••••••"), field("Role", "Editor")] },
        { text: "Create the account.", screen: [button("Create admin"), done("Admin created")] },
        { text: "They sign in at /admin/login, choose their own password and see only the Editor pages.", screen: [{ t: "table", head: ["Person", "Role", "Status"], rows: [["New Writer", "Editor", "Active"]] }] },
      ],
    },
  }],

  [/^\/admin\/roles/, {
    title: "Roles & Access",
    about: "A role is a ready-made set of permissions, such as Editor or Support. Everyone in the role gets what you tick here.",
    steps: [
      "Click “Edit permissions” on the role you want to change, or “New role” to make one.",
      "Each row is an admin page. Each column is what the person may do there.",
      "Tick a box to allow it. Untick it to take it away.",
      "Boxes that must go together are ticked for you.",
      "Click “Save role”. It applies to everyone in that role.",
      "To put a person in a role, open Admin Users and choose it there.",
    ],
    parts: [
      ["View", "Can open the page and read it."],
      ["Create", "Can add new items."],
      ["Edit", "Can change existing items."],
      ["Delete", "Can remove items for good. Give it with care."],
      ["Built-in", "This role cannot be renamed or deleted, but you can change its permissions."],
      ["Delete role", "Only works when nobody is in the role."],
    ],
    tips: [
      "Give people only what their work needs.",
      "You can only give access that you have yourself. A super admin can change every role.",
      "Super admins can always open everything, whatever their role says.",
    ],
    example: {
      goal: "Let the Editor role manage the photo gallery",
      steps: [
        { text: "Click “Edit permissions” on the Editor card.", screen: [{ t: "table", head: ["Role", "People"], rows: [["Editor", "2"]] }, button("Edit permissions")] },
        { text: "In the Media row, tick View, Create and Edit. Leave Delete empty if they should not remove photos.", screen: [{ t: "ticks", rows: [["Careers", "vced"], ["Media", "vce"]] }] },
        { text: "Click “Save role”.", screen: [button("Save role"), done("Role saved")] },
        { text: "Every Editor now sees Media in the left menu.", screen: [{ t: "table", head: ["Editor can open"], rows: [["Menus & Pages"], ["Careers"], ["Media"]] }] },
      ],
    },
  }],

  [/^\/admin\/audit/, {
    title: "Audit Log",
    about: "A record of who did what, and when. Nobody can change or delete entries from this panel.",
    steps: [
      "Choose a person, or keep “Everyone”.",
      "Choose an area, or keep “Everything”.",
      "Click “Show”.",
      "Read each row: when, what was done, who did it, and to what.",
      "Use “Older” and “Newer” at the bottom to move through the pages.",
    ],
    parts: [
      ["Action", "What was done, in plain words."],
      ["Who", "The person’s name, role and email."],
      ["What", "The article, job, person or role that was changed."],
      ["IP", "The internet address it was done from."],
      ["Clear", "Removes the filters."],
    ],
    tips: ["Wrong passwords for an email nobody knows can mean someone is guessing. Make sure everyone has a strong password."],
    example: {
      goal: "See everything one person did",
      steps: [
        { text: "Choose the person and click “Show”.", screen: [field("Person", "editor@example.com"), button("Show")] },
        { text: "The list shows only their work, newest first.", screen: [{ t: "table", head: ["When", "Action", "What"], rows: [["Today, 11:20", "Edited in Insights", "GST changes explained"], ["Today, 11:05", "Signed in", "–"]] }] },
        { text: "Click “Clear” to see everyone again.", screen: [button("Clear")] },
      ],
    },
  }],

  [/^\/admin\/account/, {
    title: "My account",
    about: "Your own sign-in details, the pages you can open, and your password.",
    steps: [
      "Type your current password.",
      "Type a new password. The form shows when it is strong enough.",
      "Click “Update password”.",
      "Your other devices are signed out. You stay signed in here.",
    ],
    parts: [
      ["Email (login ID)", "The email you sign in with."],
      ["Role", "Decides what you can do in this panel."],
      ["Pages you can open", "Your access. Ask an administrator if you need more."],
    ],
    tips: ["Do not use a password you use on another website.", "Forgot your password? Another admin can set a new one in Admin Users."],
    example: {
      goal: "Change your password",
      steps: [
        { text: "Fill in both boxes.", screen: [field("Current password", "••••••••••"), field("New password", "••••••••••••••")] },
        { text: "Click the button.", screen: [button("Update password")] },
        { text: "Use the new password next time.", screen: [done("Password changed")] },
      ],
    },
  }],
]

export const guideFor = (pathname: string) => GUIDES.find(([path]) => path.test(pathname))?.[1]
