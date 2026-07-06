const API_URL = "http://127.0.0.1:8000";
let allTasks = [];

function showToast(message, type = "success") {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");

  const bgClass = type === "success" ? "bg-slate-800" : "bg-red-600";

  toast.className = `${bgClass} text-white px-5 py-3 rounded-lg shadow-xl text-sm font-medium transform transition-all duration-300 translate-y-10 opacity-0 flex items-center gap-2`;
  toast.innerHTML =
    type === "success"
      ? `<svg class="w-4 h-4 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg> ${message}`
      : `<svg class="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg> ${message}`;

  container.appendChild(toast);

  setTimeout(() => {
    toast.classList.remove("translate-y-10", "opacity-0");
  }, 10);

  setTimeout(() => {
    toast.classList.add("opacity-0", "translate-x-10");
    setTimeout(() => toast.remove(), 300);
  }, 3000);
}

async function fetchTasks() {
  try {
    const response = await fetch(`${API_URL}/tasks`);
    allTasks = await response.json();
    updateDropdownFilters();
    renderTasks();
  } catch (error) {
    showToast("Cannot connect to backend.", "error");
  }
}

function updateDropdownFilters() {
  const populate = (id, field) => {
    const el = document.getElementById(id);
    const currentVal = el.value || "All";
    const uniqueVals = [
      ...new Set(allTasks.map((t) => t[field]).filter(Boolean)),
    ];

    el.innerHTML = '<option value="All">All</option>';
    uniqueVals.forEach((val) =>
      el.insertAdjacentHTML(
        "beforeend",
        `<option value="${val}">${val}</option>`,
      ),
    );
    el.value = uniqueVals.includes(currentVal) ? currentVal : "All";
  };

  populate("filterStatus", "status");
  populate("filterPriority", "priority");
  populate("filterOwner", "owner");
}

function renderTasks() {
  const tbody = document.getElementById("taskTableBody");
  const statusF = document.getElementById("filterStatus").value;
  const priorityF = document.getElementById("filterPriority").value;
  const ownerF = document.getElementById("filterOwner").value;

  tbody.innerHTML = "";

  const filteredTasks = allTasks.filter(
    (t) =>
      (statusF === "All" || t.status === statusF) &&
      (priorityF === "All" || t.priority === priorityF) &&
      (ownerF === "All" || t.owner === ownerF),
  );

  filteredTasks.forEach((task) => {
    const cleanPriority = (task.priority || "").trim();
    const safePriority = cleanPriority.toLowerCase();

    let rowColor = "bg-white hover:bg-slate-50";
    if (safePriority === "high") rowColor = "bg-rose-50 hover:bg-rose-100";
    if (safePriority === "medium") rowColor = "bg-amber-50 hover:bg-amber-100";
    if (safePriority === "low") rowColor = "bg-sky-50 hover:bg-sky-100";

    const statusPill =
      task.status === "Completed"
        ? "bg-emerald-100 text-emerald-700 border-emerald-200"
        : "bg-amber-100 text-amber-700 border-amber-200";

    const score = task.confidence_score || 100;
    let confidenceBadge = "";
    if (score >= 90) {
      confidenceBadge = `<span class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold bg-emerald-100 text-emerald-700 border border-emerald-200" title="High Confidence"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${score}%</span>`;
    } else if (score >= 70) {
      confidenceBadge = `<span class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold bg-amber-100 text-amber-700 border border-amber-200" title="Medium Confidence"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>${score}%</span>`;
    } else {
      confidenceBadge = `<span class="inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-bold bg-rose-100 text-rose-700 border border-rose-200" title="Low Confidence (Needs Human Review)"><svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>${score}%</span>`;
    }
    const row = `
                    <tr class="border-b border-slate-100 transition-colors ${rowColor}">
                        <td class="p-4 align-top">
                            <div class="text-sm font-bold text-slate-500 mb-2">#${task.id}</div>
                            ${confidenceBadge}
                        </td>
                        <td class="p-4">
                            <textarea 
                                oninput="this.style.height = 'auto'; this.style.height = this.scrollHeight + 'px';" 
                                onchange="updateTask(${task.id}, 'task_description', this.value)" 
                                class="w-full bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-blue-500 outline-none resize-none overflow-hidden" 
                                rows="1">${task.task_description}</textarea>
                        </td>
                        <td class="p-4">
                            <input type="text" value="${task.owner}" onchange="updateTask(${task.id}, 'owner', this.value)" class="w-full bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-blue-500 outline-none font-medium">
                        </td>
                        <td class="p-4">
                            <input type="text" value="${task.due_date}" onchange="updateTask(${task.id}, 'due_date', this.value)" class="w-full bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-blue-500 outline-none text-sm">
                        </td>
                        <td class="p-4">
                            <select onchange="updateTask(${task.id}, 'priority', this.value)" class="w-full bg-transparent border-b-2 border-transparent hover:border-slate-300 focus:border-blue-500 outline-none cursor-pointer font-medium">
                                <option value="High" ${safePriority === "high" ? "selected" : ""}>High</option>
                                <option value="Medium" ${safePriority === "medium" ? "selected" : ""}>Medium</option>
                                <option value="Low" ${safePriority === "low" ? "selected" : ""}>Low</option>
                            </select>
                        </td>
                        <td class="p-4">
                            <select onchange="updateTask(${task.id}, 'status', this.value)" class="w-full outline-none cursor-pointer text-xs font-bold px-3 py-1.5 rounded-full border appearance-none text-center shadow-sm ${statusPill}">
                                <option value="Pending" ${task.status === "Pending" ? "selected" : ""}>Pending</option>
                                <option value="Completed" ${task.status === "Completed" ? "selected" : ""}>Completed</option>
                            </select>
                        </td>
                        <td class="p-4 text-center">
                            <button onclick="deleteTask(${task.id})" class="text-slate-400 hover:text-red-600 transition outline-none p-1 rounded hover:bg-white/50" title="Delete Task">
                                <svg class="w-5 h-5 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"></path></svg>
                            </button>
                        </td>
                    </tr>
                `;
    tbody.insertAdjacentHTML("beforeend", row);
  });

  setTimeout(() => {
    document.querySelectorAll("#taskTableBody textarea").forEach((ta) => {
      ta.style.height = "auto";
      ta.style.height = ta.scrollHeight + "px";
    });
  }, 10);
}

async function generateTasks() {
  const notes = document.getElementById("notesInput").value;
  if (!notes) return showToast("Please paste some notes first!", "error");

  document.getElementById("loadingMsg").classList.remove("hidden");
  document.getElementById("generateBtn").disabled = true;
  document.getElementById("generateBtn").classList.add("opacity-75");

  try {
    await fetch(`${API_URL}/process`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ notes: notes }),
    });

    document.getElementById("notesInput").value = "";
    await fetchTasks();
    showToast("Tasks successfully extracted!");
  } catch (error) {
    showToast("Error parsing AI response.", "error");
  } finally {
    document.getElementById("loadingMsg").classList.add("hidden");
    document.getElementById("generateBtn").disabled = false;
    document.getElementById("generateBtn").classList.remove("opacity-75");
  }
}

async function updateTask(id, field, value) {
  const payload = {};
  payload[field] = value;

  try {
    await fetch(`${API_URL}/tasks/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    fetchTasks();
    showToast("Task updated successfully!");
  } catch (error) {
    showToast("Failed to update task.", "error");
  }
}

async function deleteTask(id) {
  if (!window.confirm("Delete this task? This cannot be undone.")) return;

  try {
    await fetch(`${API_URL}/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
    showToast("Task deleted.");
  } catch (error) {
    showToast("Failed to delete task.", "error");
  }
}

function exportToCSV() {
  if (allTasks.length === 0) return showToast("No tasks to export!", "error");

  const headers = [
    "ID",
    "Description",
    "Owner",
    "Due Date",
    "Priority",
    "Status",
  ];
  const rows = allTasks.map(
    (t) =>
      `"${t.id}","${t.task_description}","${t.owner}","${t.due_date}","${t.priority}","${t.status}"`,
  );

  const csvContent =
    "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
  const encodedUri = encodeURI(csvContent);

  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", "ai_tasks.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  showToast("CSV downloaded successfully!");
}

fetchTasks();
