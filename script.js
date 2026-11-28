
document.addEventListener("DOMContentLoaded", function () {

  // --------------------------------
  // FLEXIDELIVER DEMO DATA
  // --------------------------------

  const orders = [
    { id: "FD-2048", platform: "Meesho", status: "In transit" },
    { id: "FD-2051", platform: "Flipkart", status: "Scheduled" },
    { id: "FD-2058", platform: "Amazon", status: "In transit" }
  ];

  let savedSchedules = [];
  let map = null;
  let courierMarker = null;
  let routeLine = null;
  let toastTimer = null;


  // --------------------------------
  // PAGE NAVIGATION
  // --------------------------------

  const pages = document.querySelectorAll(".page");
  const navButtons = document.querySelectorAll("[data-page]");
  const pageTitle = document.getElementById("pageTitle");

  const titles = {
    home: "Dashboard",
    schedule: "Schedule",
    tracking: "Track your order",
    messenger: "Messenger"
  };

  function showPage(pageName) {
    const selectedPage = document.getElementById(pageName);

    if (!selectedPage) {
      return;
    }

    // Hide every dashboard page
    pages.forEach(function (page) {
      page.classList.remove("active");
    });

    // Show the requested page
    selectedPage.classList.add("active");

    // Update selected navigation button
    document.querySelectorAll(".nav-link").forEach(function (button) {
      button.classList.toggle(
        "active",
        button.dataset.page === pageName
      );
    });

    // Update top heading
    pageTitle.textContent = titles[pageName] || "Dashboard";

    // Make the new page start from the top
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });

    // Leaflet needs the map container to be visible
    if (pageName === "tracking") {
      setTimeout(function () {
        initializeMap();
        if (map) {
          map.invalidateSize();
        }
      }, 150);
    }
  }

  // Event delegation: every navigation button/card works
  document.addEventListener("click", function (event) {
    const button = event.target.closest("[data-page]");

    if (!button) {
      return;
    }

    event.preventDefault();

    const pageName = button.dataset.page;
    showPage(pageName);
  });


  // --------------------------------
  // TOAST MESSAGE
  // --------------------------------

  const toast = document.getElementById("toast");

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
      toast.classList.remove("show");
    }, 2800);
  }


  // --------------------------------
  // SEARCH ORDERS
  // --------------------------------

  const searchInput = document.getElementById("searchOrders");

  searchInput.addEventListener("input", function () {
    const searchValue = searchInput.value.toLowerCase();

    document.querySelectorAll("#ordersTable tr").forEach(function (row) {
      const rowText = row.textContent.toLowerCase();

      row.style.display = rowText.includes(searchValue)
        ? ""
        : "none";
    });
  });


  // --------------------------------
  // NOTIFICATIONS
  // --------------------------------

  document.getElementById("notificationButton").addEventListener(
    "click",
    function () {
      showToast("You have no new notifications.");
    }
  );


  // --------------------------------
  // SCHEDULE FORM
  // --------------------------------

  const scheduleForm = document.getElementById("scheduleForm");
  const scheduleList = document.getElementById("scheduleList");
  const scheduleCount = document.getElementById("scheduledCount");
  const availabilitySummary = document.getElementById("availabilitySummary");

  const dateInput = document.getElementById("scheduleDate");

  // Prevent selecting a past date
  const today = new Date();
  const localDate = new Date(
    today.getTime() - today.getTimezoneOffset() * 60000
  ).toISOString().split("T")[0];

  dateInput.min = localDate;

  scheduleForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const order = document.getElementById("scheduleOrder").value;
    const date = document.getElementById("scheduleDate").value;
    const time = document.getElementById("scheduleTime").value;
    const note = document.getElementById("scheduleNote").value.trim();

    if (!order || !date || !time) {
      showToast("Please complete the required fields.");
      return;
    }

    const schedule = {
      order: order,
      date: date,
      time: time,
      note: note
    };

    savedSchedules.push(schedule);

    renderSchedules();

    availabilitySummary.textContent = date + " · " + time;

    scheduleCount.textContent = String(
      Number(scheduleCount.textContent) + 1
    );

    scheduleForm.reset();
    dateInput.min = localDate;

    showToast("Your delivery preference has been saved.");
  });

  function renderSchedules() {
    if (savedSchedules.length === 0) {
      scheduleList.innerHTML =
        '<p class="empty">Your saved schedules will appear here.</p>';
      return;
    }

    scheduleList.innerHTML = "";

    savedSchedules.forEach(function (schedule) {
      const entry = document.createElement("div");
      entry.className = "schedule-entry";

      const title = document.createElement("strong");
      title.textContent = schedule.order;

      const details = document.createElement("p");
      details.textContent = schedule.date + " · " + schedule.time;

      const note = document.createElement("p");
      note.textContent = schedule.note || "No additional instructions.";

      entry.appendChild(title);
      entry.appendChild(details);
      entry.appendChild(note);

      scheduleList.appendChild(entry);
    });
  }


  // --------------------------------
  // TRACKING ORDER SELECTOR
  // --------------------------------

  const trackingOrder = document.getElementById("trackingOrder");
  const trackingPlatform = document.getElementById("trackingPlatform");
  const trackingStatus = document.getElementById("trackingStatus");

  trackingOrder.addEventListener("change", function () {
    const selectedOrder = orders.find(function (order) {
      return order.id === trackingOrder.value;
    });

    if (!selectedOrder) {
      return;
    }

    trackingPlatform.textContent =
      selectedOrder.platform + " order · " + selectedOrder.id;

    trackingStatus.textContent =
      selectedOrder.status === "In transit"
        ? "Your order is on the way."
        : "Your order is scheduled.";

    showToast("Showing " + selectedOrder.id);
  });


  // --------------------------------
  // INTERACTIVE DEMO MAP
  // --------------------------------

  function initializeMap() {
    const mapElement = document.getElementById("deliveryMap");

    if (map || !mapElement) {
      return;
    }

    // If Leaflet did not load, show a useful fallback
    if (typeof L === "undefined") {
      mapElement.innerHTML =
        '<div style="padding:25px;font-size:13px;color:#777;">' +
        "The demo map needs an internet connection to load. " +
        "Please reconnect and refresh the page." +
        "</div>";
      return;
    }

    // Sample coordinates for demonstration only
    const startPoint = [13.0827, 80.2707];
    const destination = [13.0674, 80.2376];

    map = L.map("deliveryMap").setView(startPoint, 13);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap contributors",
      maxZoom: 19
    }).addTo(map);

    courierMarker = L.marker(startPoint)
      .addTo(map)
      .bindPopup("Demo delivery agent");

    L.marker(destination)
      .addTo(map)
      .bindPopup("Demo delivery destination");

    routeLine = L.polyline(
      [startPoint, destination],
      {
        color: "#c69a43",
        weight: 4,
        dashArray: "8, 8"
      }
    ).addTo(map);

    map.fitBounds(routeLine.getBounds(), {
      padding: [35, 35]
    });
  }


  // --------------------------------
  // MESSENGER
  // --------------------------------

  const chatForm = document.getElementById("chatForm");
  const chatInput = document.getElementById("chatInput");
  const messages = document.getElementById("messages");
  const chatLanguage = document.getElementById("chatLanguage");

  function sendMessage(message) {
    const cleanedMessage = message.trim();

    if (!cleanedMessage) {
      return;
    }

    const messageElement = document.createElement("div");
    messageElement.className = "message sent";

    // textContent prevents user input from becoming HTML
    messageElement.textContent = cleanedMessage;

    const time = document.createElement("small");
    time.textContent = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit"
    });

    messageElement.appendChild(time);
    messages.appendChild(messageElement);

    messages.scrollTop = messages.scrollHeight;

    showToast("Demo message added to conversation.");
  }

  chatForm.addEventListener("submit", function (event) {
    event.preventDefault();

    sendMessage(chatInput.value);
    chatInput.value = "";
  });

  // Quick reply buttons
  document.querySelectorAll("[data-message]").forEach(function (button) {
    button.addEventListener("click", function () {
      sendMessage(button.dataset.message);
    });
  });

  // Language selection demo
  chatLanguage.addEventListener("change", function () {
    showToast(
      "Chat language selected: " + chatLanguage.value +
      ". Translation requires backend integration."
    );
  });


  // --------------------------------
  // INITIAL PAGE
  // --------------------------------

  showPage("home");

});
