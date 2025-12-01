# GenFlow: GenAI + Application Flow Designer

GenFlow is an intelligent, full-stack platform designed to revolutionize software testing by combining visual application flow modeling with Generative AI (GenAI). It automatically generates comprehensive test scenarios and corresponding Playwright/TypeScript automation code directly from a captured DOM structure, drastically accelerating test development and improving traceability.
<br/>
<br/>

---

### 🚀 Key Value Proposition

---

<br/>
The project's core strength is its ability to bridge the gap between application design, test coverage clarity, and automation efficiency.

**50% Automation Acceleration:** By automatically generating Page Object Model (POM) code and Test Specs, automation engineers can shift their focus from writing initial boilerplate code to critical refinement and maintenance, aiming to boost their daily output by fixing/optimizing 10-15 tests instead of developing 5.

**Visual Traceability:** The ReactFlow graph provides a dynamic and clear visualization of the application's structure and components to all stakeholders, ensuring clear coverage and reducing the risk of bugs in production.

**Intelligent DOM Analysis:** The system uses LLM agents to analyze semantic-rich DOM data (cleaned by the extension) and generate contextually relevant test cases.
<br/>
<br/>

---

### 🛠️ Technical Stack

---

<br/>
This project is divided into three interconnected components, showcasing expertise across the full stack.
Component Technology Key Libraries/Frameworks Purpose
Backend Python / Django Django, DjangoRESTFramework (DRF), django-cors-headers, google-genai API services, Data persistence, GenAI Agent pipeline management.
Frontend React.js / JavaScript ReactFlow, MUI, Axios Interactive flow visualization, UI components, API consumption.
Extension Vanilla JavaScript N/A DOM Capture, Cleaning, and transmission to the DRF API.

---

### 📐 Application Flow: Capture to Code Generation

---

<br/>

The entire lifecycle of test generation is automated through a multi-stage pipeline:

DOM Capture (Browser Extension: genflow_extension)

    The user clicks the GenFlow extension icon on the target page.

    The content.js script injects into the page and performs an Intelligent DOM Clean-up:

        It removes meaningless visual attributes (style, width, SVG details).

        It captures runtime Event Listeners using a JavaScript monkey patch.

        It strips purely presentational nodes (e.g., <script>, <style>).

    The cleaned, nested DOM JSON is packaged and $\text{POST}$ed to the Django backend API (/api/captures/).

Graph Construction (Django Backend: views.py)

    The DRF view capture_dom receives the JSON data.

    In an atomic transaction, the raw DOM is saved to the CapturedDOM model.

    The recursive function extract_nodes_and_edges is called to parse the nested DOM JSON.

    Nodes (UI elements with meaningful attributes like ID, data-testid) and Edges (parent-child relationships) are created in the database, building the visual model.

Component Identification (Backend Agent Pipeline)

    The start_agent_pipeline function is triggered as an asynchronous task (currently a synchronous call placeholder).

    It calls identify_components_for_llm (in utils.py) to apply heuristics and group related Nodes into a PageComponentModel (e.g., "Login Form").

GenAI Test & Code Generation (Django Backend: llm_test_case_generator_agent)

    The LLM Agent pipeline runs for each identified component.

    Agent 1 (Test Case Generation): Receives the component context and a limited list of interactive nodes. It generates a clean JSON array of test scenarios, including Gherkin-style steps and validations. These are saved to GeneratedTestCase.

    Agent 2 (Code Generation): Takes a specific generated test case and its context. It outputs a JSON object containing two strings: page_object_code and test_spec_code (Playwright/TypeScript). These are saved to AutomatedTestCase.

Visualization & Action (Frontend: frontend)

    The CapturedDOMList.jsx page shows a list of captured pages.

    Selecting a page navigates to GraphPage.jsx.

    GraphPage.jsx fetches the Nodes, Edges, and Generated Test Cases (testcases_by_page API).

    ApplicationFlow.jsx renders the graph using ReactFlow.

    The RightPanel displays the LLM-generated Test Cases and Automation Code, providing the final value to the QA Engineer.

### 💻 Local Setup and Running the Project

Prerequisites

    Python 3.10+

    npm or yarn

    Google GenAI API Key (For the LLM agents)

### 1. Backend Setup (genflow/backend)

Bash

Navigate to the backend directory

    cd genflow/backend

Create and activate a virtual environment

    python -m venv venv
    source venv/bin/activate # On Linux/macOS
    .\venv\Scripts\activate # On Windows

Install dependencies

    pip install -r requirements.txt

IMPORTANT: Configure Environment Variables

Create a .env file or export your LLM credentials.

The LLM_STUDIO_CLIENT/LLM_BACKEND logic is in graphManager/utils.py

If using google-genai, set your API key:

    export GEMINI_API_KEY="YOUR_API_KEY"

Apply database migrations

    python manage.py makemigrations graphManager
    python manage.py migrate

Start the Django server

Note: The extension is configured to post to port 8000

    python manage.py runserver

### 2. Frontend Setup (genflow/frontend)

Navigate to the frontend directory

    cd genflow/frontend

Install dependencies

    npm install

Start the React development server

    npm start

The application should open at http://localhost:3000

### 3. Browser Extension Setup (genflow/genflow_extension)

- Open Google Chrome and navigate to chrome://extensions.

- Enable Developer mode (toggle in the top right corner).

- Click Load unpacked.

- Select the genflow/genflow_extension folder.

- The GenFlow extension icon should now appear in your toolbar.

### 🚀 Running the Full Flow

Ensure both the Backend (:8000) and Frontend (:3000) are running.

Navigate to any website in Chrome.

Click the GenFlow extension icon and follow the prompts to capture the DOM.

The captured data will be sent to the Django backend, which will start the GenAI analysis.

Open the GenFlow Frontend (http://localhost:3000).

Go to the Captured DOMs list to see the recently captured page.

Click Continue to view the application flow graph and the LLM-generated Test Cases and Automation Code in the right panel.
