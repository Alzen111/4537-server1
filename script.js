class PatientDatabaseManager {
  constructor(backendBaseURL) {
    this.backendBaseURL = backendBaseURL;
    this.defaultPatients = [
      ["Sara Brown", "1901-01-01"],
      ["John Smith", "1941-01-01"],
      ["Jack Ma", "1961-01-30"],
      ["Elon Musk", "1999-01-01"]
    ];
    this.initializeElements();
    this.attachEventListeners();
  }

  initializeElements() {
    this.insertBtn = document.getElementById("insertBtn");
    this.insertResponseDiv = document.getElementById("insertResponse");
    this.sqlQuery = document.getElementById("sqlQuery");
    this.runQueryBtn = document.getElementById("runQueryBtn");
    this.queryResponseDiv = document.getElementById("queryResponse");
  }

  attachEventListeners() {
    this.insertBtn.addEventListener("click", () => this.handleInsertPatients());
    this.runQueryBtn.addEventListener("click", () => this.handleRunQuery());
  }

  async handleInsertPatients() {
    try {
      for (const [name, dob] of this.defaultPatients) {
        await this.insertPatient(name, dob);
      }
      this.insertResponseDiv.textContent = "Inserted patients successfully";
    } catch (err) {
      this.insertResponseDiv.textContent = "Error: " + err.message;
    }
  }

  async insertPatient(name, dob) {
    const sql = "INSERT INTO patient (name, dateOfBirth) VALUES (?, ?)";
    const res = await fetch(this.backendBaseURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sql, params: [name, dob] })
    });
    return await res.json();
  }

  async handleRunQuery() {
    const sql = this.sqlQuery.value.trim();
    if (!sql) {
      alert("Please enter an SQL query!");
      return;
    }

    const lower = sql.toLowerCase();

    try {
      let data;
      if (lower.startsWith("select")) {
        data = await this.executeSelectQuery(sql);
      } else if (lower.startsWith("insert")) {
        data = await this.executeInsertQuery(sql);
      } else {
        this.queryResponseDiv.textContent = "Only SELECT or INSERT queries are allowed.";
        return;
      }
      this.queryResponseDiv.textContent = JSON.stringify(data, null, 2);
    } catch (err) {
      this.queryResponseDiv.textContent = "Error: " + err.message;
    }
  }

  async executeSelectQuery(sql) {
    const url = `${this.backendBaseURL}?query=${encodeURIComponent(sql)}`;
    const res = await fetch(url);
    return await res.json();
  }

  async executeInsertQuery(sql) {
    const res = await fetch(this.backendBaseURL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sql, params: [] })
    });
    return await res.json();
  }
}

const dbManager = new PatientDatabaseManager(
  "https://45377-lab5-pair-production.up.railway.app/lab5/api/v1/sql"
);
