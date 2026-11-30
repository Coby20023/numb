/* Supabase Auth and RLS-protected admin tools for the static site. */
(function () {
  "use strict";

  var client = window.moyendaSupabase;
  var state = { role: null, email: null };
  var storageBucket = "moyenda-gallery";
  var $ = function (id) { return document.getElementById(id); };

  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  function errorText(error) {
    return error && error.message ? error.message : "The request failed.";
  }

  function showLogin(message) {
    state.role = null;
    state.email = null;
    $("app-view").classList.add("hidden");
    $("login-view").classList.remove("hidden");
    $("login-msg").textContent = message || "";
  }

  function showApp(user, role) {
    state.role = role;
    state.email = user.email || "";
    $("who").textContent = state.email + " \u00B7 " + role;
    $("login-view").classList.add("hidden");
    $("app-view").classList.remove("hidden");
    showTab("overview");
    refreshBadges();
  }

  function verifyAdmin(session) {
    if (!session || !session.user) return Promise.reject(new Error("Please sign in again."));
    return client.from("admin_users").select("role")
      .eq("user_id", session.user.id).maybeSingle()
      .then(function (result) {
        if (result.error) throw result.error;
        if (!result.data || ["owner", "editor", "viewer"].indexOf(result.data.role) === -1) {
          return client.auth.signOut().then(function () {
            throw new Error("This Supabase account does not have an approved admin role.");
          });
        }
        showApp(session.user, result.data.role);
      });
  }

  $("login-form").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.currentTarget;
    var button = form.querySelector('button[type="submit"]');
    var email = form.elements.namedItem("email").value.trim();
    var password = form.elements.namedItem("password").value;
    $("login-msg").textContent = "";
    if (!client) {
      $("login-msg").textContent = window.moyendaSupabaseConfigError ?
        errorText(window.moyendaSupabaseConfigError) :
        "Supabase is not configured. Set the project URL and public key in assets/js/app.js.";
      return;
    }
    button.disabled = true;
    client.auth.signInWithPassword({ email: email, password: password })
      .then(function (result) {
        if (result.error) throw result.error;
        form.elements.namedItem("password").value = "";
        return verifyAdmin(result.data.session);
      })
      .catch(function (error) {
        $("login-msg").textContent = errorText(error);
      })
      .then(function () { button.disabled = false; });
  });

  $("logout").addEventListener("click", function () {
    if (!client) return showLogin("Supabase is not configured.");
    client.auth.signOut().then(function (result) {
      if (result.error) throw result.error;
      showLogin("You have signed out.");
    }).catch(function (error) {
      $("content").prepend(el("p", "admin-msg err", "Sign-out failed: " + errorText(error)));
    });
  });

  /* ---- Icons (inline SVG, no external files) ---- */
  var ICON_PATHS = {
    dashboard: '<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',
    chart: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/><path d="m9 16 2 2 4-4"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
    box: '<path d="m7.5 4.27 9 5.15"/><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/>',
    bed: '<path d="M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9"/>',
    pin: '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
    compass: '<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-2.12 6.36-6.36 2.12 2.12-6.36z"/>',
    image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.09-3.09a2 2 0 0 0-2.82 0L6 21"/>',
    text: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M16 13H8M16 17H8M10 9H8"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".6"/><circle cx="17.5" cy="10.5" r=".6"/><circle cx="8.5" cy="7.5" r=".6"/><circle cx="6.5" cy="12.5" r=".6"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.9 0 1.5-.7 1.5-1.5 0-.4-.2-.8-.4-1.1-.3-.3-.4-.7-.4-1.1 0-.8.7-1.5 1.5-1.5H16c3.3 0 6-2.7 6-6 0-4.9-4.5-8.8-10-8.8z"/>',
    news: '<path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2"/><path d="M18 14h-8M15 18h-5M10 6h8v4h-8z"/>',
    help: '<circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/>',
    alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    camera: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><path d="M17.5 6.5h.01"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="2"/><path d="M12 18h.01"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    file: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/>'
  };

  function icon(name) {
    return '<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" ' +
      'stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICON_PATHS[name] || "") + "</svg>";
  }

  var SPECS = {
    packages: {
      label: "Package",
      columns: ["title", "duration", "price_text", "status"],
      fields: { title: "text", summary: "long", description: "long", duration: "text", price_text: "text", includes: "long", image_path: "text", status: "enum:draft,published", sort_order: "int" },
      order: "sort_order"
    },
    accommodation: {
      label: "Accommodation",
      columns: ["name", "location", "price_text", "status"],
      fields: { name: "text", location: "text", description: "long", price_text: "text", contact_note: "text", image_path: "text", status: "enum:draft,published", sort_order: "int" },
      order: "sort_order"
    },
    destinations: {
      label: "Destination",
      columns: ["name", "slug", "image_path", "status"],
      fields: { name: "text", slug: "text", summary: "long", description: "long", image_path: "text", status: "enum:draft,published", sort_order: "int" },
      order: "sort_order"
    },
    activities: {
      label: "Activity",
      columns: ["name", "slug", "category", "status"],
      fields: { name: "text", slug: "text", category: "text", summary: "long", description: "long", image_path: "text", status: "enum:draft,published", sort_order: "int" },
      order: "sort_order"
    },
    gallery_items: {
      label: "Gallery item",
      columns: ["title", "image_path", "category", "status"],
      fields: { title: "text", alt_text: "text", category: "text", image_path: "text", status: "enum:draft,published", sort_order: "int" },
      order: "sort_order",
      gallery: true
    },
    website_content: {
      label: "Homepage text",
      columns: ["content_key", "status"],
      fields: { content_key: "enum:intro_title,intro_description,hero_eyebrow,contact_prompt", value: "long", status: "enum:draft,published" },
      order: "created_at"
    },
    blog_posts: {
      label: "Blog post",
      columns: ["title", "slug", "status", "published_at"],
      fields: { title: "text", slug: "text", excerpt: "long", body: "long", status: "enum:draft,published", published_at: "timestamp" },
      order: "created_at"
    },
    faq_entries: {
      label: "FAQ entry",
      columns: ["question", "category", "status"],
      fields: { category: "enum:about,hiking,safaris,destinations,tour_preparation,bookings,travel_information,safety,wildlife,customer_support", question: "long", answer: "long", status: "enum:draft,approved,retired" },
      order: "created_at"
    }
  };

  var TABS = [
    { id: "overview", label: "Overview", icon: icon("dashboard"), render: renderOverview },
    { id: "visitors", label: "Visitors", icon: icon("chart"), render: renderVisitors },
    { id: "bookings", label: "Bookings", icon: icon("calendar"), render: renderBookings },
    { id: "inquiries", label: "Customer inquiries", icon: icon("mail"), render: renderInquiries },
    { id: "packages", label: "Packages", icon: icon("box"), render: function (c) { return renderContent(c, "packages"); } },
    { id: "accommodation", label: "Accommodation", icon: icon("bed"), render: function (c) { return renderContent(c, "accommodation"); } },
    { id: "destinations", label: "Destinations", icon: icon("pin"), render: function (c) { return renderContent(c, "destinations"); } },
    { id: "activities", label: "Activities", icon: icon("compass"), render: function (c) { return renderContent(c, "activities"); } },
    { id: "gallery", label: "Gallery", icon: icon("image"), render: function (c) { return renderContent(c, "gallery_items"); } },
    { id: "website-content", label: "Website content", icon: icon("text"), render: function (c) { return renderContent(c, "website_content"); } },
    { id: "backgrounds", label: "Page backgrounds", icon: icon("palette"), render: renderBackgrounds },
    { id: "blog", label: "Blog", icon: icon("news"), render: function (c) { return renderContent(c, "blog_posts"); } },
    { id: "faq", label: "FAQ approval", icon: icon("help"), render: function (c) { return renderContent(c, "faq_entries"); } },
    { id: "unanswered", label: "Unanswered", icon: icon("alert"), render: renderUnanswered },
    { id: "conversations", label: "Conversations", icon: icon("chat"), render: renderConversations },
    { id: "sync", label: "Instagram", icon: icon("camera"), render: renderSync },
    { id: "settings", label: "Business settings", icon: icon("settings"), render: renderSettings }
  ];

  window.moyendaAdmin = {
    client: client, el: el, TABS: TABS, state: state, errorText: errorText, showTab: showTab,
    canWrite: canWrite, headRow: headRow, cell: cell, wrap: wrap, count: count, current: "overview"
  };

  function renderNav(activeId) {
    var nav = $("tabs");
    nav.textContent = "";
    TABS.forEach(function (item) {
      var button = el("button", item.id === activeId ? "active" : "", item.label);
      if (item.icon) button.insertAdjacentHTML("afterbegin", item.icon);
      if (item.badge) button.appendChild(el("span", "badge", String(item.badge)));
      button.type = "button";
      button.setAttribute("aria-current", item.id === activeId ? "page" : "false");
      button.addEventListener("click", function () { showTab(item.id); });
      nav.appendChild(button);
    });
    var active = nav.querySelector("button.active");
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
  }

  /* Red counters on the tabs that need attention (new bookings, inquiries, open questions). */
  function refreshBadges() {
    Promise.all([
      count("bookings", [["status", "requested"]]),
      count("customer_inquiries", [["status", "new"]]),
      count("unanswered_questions", [["status", "open"]])
    ]).then(function (values) {
      var map = { bookings: values[0], inquiries: values[1], unanswered: values[2] };
      TABS.forEach(function (tab) { tab.badge = map[tab.id] || 0; });
      renderNav(window.moyendaAdmin.current);
    }).catch(function () {});
  }

  function showTab(id) {
    var tab = TABS.filter(function (item) { return item.id === id; })[0] || TABS[0];
    window.moyendaAdmin.current = tab.id;
    renderNav(tab.id);
    var content = $("content");
    content.textContent = "Loading...";
    Promise.resolve(tab.render(content)).catch(function (error) {
      content.textContent = "";
      content.appendChild(el("p", "admin-msg err", "Could not load this section: " + errorText(error)));
    });
  }

  function count(table, filters) {
    var query = client.from(table).select("id", { count: "exact", head: true });
    (filters || []).forEach(function (filter) { query = query.eq(filter[0], filter[1]); });
    return query.then(function (result) {
      if (result.error) throw result.error;
      return result.count || 0;
    });
  }

  /* ---- Overview and Visitors ---- */
  var VISITOR_DAYS = 30;

  function loadSummary(days) {
    return client.rpc("analytics_summary", { p_days: days }).then(function (result) {
      if (result.error) return { error: result.error };
      return { data: result.data };
    });
  }

  function fmt(number) {
    return Number(number || 0).toLocaleString();
  }

  function fmtDay(value) {
    var date = new Date(String(value) + "T00:00:00");
    return isNaN(date) ? String(value) : date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
  }

  function pageName(key) {
    var found = BG_PAGES.filter(function (pair) { return pair[0] === key; })[0];
    return found && key !== "all" ? found[1] : key;
  }

  function sentence(text) {
    text = String(text || "");
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  function setupNotice(error) {
    var box = el("div", "notice");
    box.appendChild(el("strong", null, "Visitor tracking is not set up yet."));
    box.appendChild(el("p", null, "Run supabase/migrations/004_analytics_and_settings.sql once in the Supabase SQL Editor, then reload this page. Visits appear after people open public pages."));
    if (error && error.message) box.appendChild(el("small", null, "Details: " + error.message));
    return box;
  }

  function statCard(iconName, label, value, tone, tabId) {
    var card = el(tabId ? "button" : "div", "dash-card tone-" + (tone || "green"));
    if (tabId) {
      card.type = "button";
      card.addEventListener("click", function () { showTab(tabId); });
    }
    var badge = el("span", "dash-ico");
    badge.innerHTML = icon(iconName);
    var body = el("span", "dash-body");
    body.appendChild(el("strong", null, fmt(value)));
    body.appendChild(el("span", "dash-label", label));
    card.appendChild(badge);
    card.appendChild(body);
    return card;
  }

  function panel(title, iconName) {
    var box = el("section", "dash-panel");
    var head = el("h3", "dash-panel-title");
    if (iconName) { var holder = el("span", "dash-panel-ico"); holder.innerHTML = icon(iconName); head.appendChild(holder); }
    head.appendChild(document.createTextNode(title));
    box.appendChild(head);
    return box;
  }

  function dayChart(daily) {
    var max = 1;
    daily.forEach(function (day) { if (day.views > max) max = day.views; });
    var chart = el("div", "daychart");
    var bars = el("div", "daybars");
    daily.forEach(function (day) {
      var col = el("div", "daycol");
      col.title = fmtDay(day.day) + ": " + fmt(day.views) + " page views, " + fmt(day.visitors) + " visitors";
      var bar = el("span", "daybar");
      bar.style.height = (day.views ? Math.max(4, Math.round(day.views / max * 100)) : 1) + "%";
      col.appendChild(bar);
      bars.appendChild(col);
    });
    chart.appendChild(bars);
    if (daily.length) {
      var axis = el("div", "dayaxis");
      axis.appendChild(el("span", null, fmtDay(daily[0].day)));
      if (daily.length > 2) axis.appendChild(el("span", null, fmtDay(daily[Math.floor(daily.length / 2)].day)));
      axis.appendChild(el("span", null, fmtDay(daily[daily.length - 1].day)));
      chart.appendChild(axis);
    }
    return chart;
  }

  function barList(title, iconName, rows, total, labelFn) {
    var box = panel(title, iconName);
    if (!rows || !rows.length) {
      box.appendChild(el("p", "form-note", "No data yet."));
      return box;
    }
    var max = rows[0].views || 1;
    var list = el("ul", "barlist");
    rows.slice(0, 8).forEach(function (row) {
      var item = el("li");
      var top = el("div", "barlist-top");
      top.appendChild(el("span", "barlist-name", labelFn ? labelFn(row) : row.name));
      var share = total ? Math.round(row.views / total * 100) : 0;
      top.appendChild(el("span", "barlist-num", fmt(row.views) + " \u00B7 " + share + "%"));
      item.appendChild(top);
      var track = el("div", "barlist-track");
      var fill = el("span", "barlist-fill");
      fill.style.width = Math.max(3, Math.round(row.views / max * 100)) + "%";
      track.appendChild(fill);
      item.appendChild(track);
      list.appendChild(item);
    });
    box.appendChild(list);
    return box;
  }

  function where(row) {
    var parts = [];
    if (row.city) parts.push(row.city);
    if (row.country) parts.push(row.country);
    return parts.length ? parts.join(", ") : "Unknown";
  }

  function pill(status) {
    return el("span", "pill pill-" + String(status || "").replace(/[^a-z]/g, ""), sentence(status));
  }

  function miniTable(headers, rows) {
    var table = el("table", "mini-table");
    table.appendChild(headRow(headers));
    var body = el("tbody");
    rows.forEach(function (cells) {
      var tr = el("tr");
      cells.forEach(function (value) {
        if (value && value.nodeType) { var td = el("td"); td.appendChild(value); tr.appendChild(td); }
        else tr.appendChild(cell(value));
      });
      body.appendChild(tr);
    });
    table.appendChild(body);
    return wrap(table);
  }

  function renderOverview(content) {
    return Promise.all([
      count("bookings", [["status", "requested"]]),
      count("customer_inquiries", [["status", "new"]]),
      count("unanswered_questions", [["status", "open"]]),
      count("conversations"),
      count("packages", [["status", "published"]]),
      count("faq_entries", [["status", "approved"]]),
      loadSummary(14),
      client.from("bookings").select("created_at,full_name,activity,destination,status").order("created_at", { ascending: false }).limit(5),
      client.from("customer_inquiries").select("created_at,name,subject,status").order("created_at", { ascending: false }).limit(5)
    ]).then(function (v) {
      var summary = v[6];
      content.textContent = "";

      var head = el("div", "dash-head");
      var titles = el("div");
      titles.appendChild(el("h2", null, "Welcome back"));
      titles.appendChild(el("p", "form-note", new Date().toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" })));
      head.appendChild(titles);
      content.appendChild(head);

      var cards = el("div", "dash-cards");
      if (summary.data) {
        cards.appendChild(statCard("eye", "Page views today", summary.data.today_views, "blue", "visitors"));
        cards.appendChild(statCard("users", "Visitors (14 days)", summary.data.unique_visitors, "purple", "visitors"));
      }
      cards.appendChild(statCard("calendar", "New booking requests", v[0], "gold", "bookings"));
      cards.appendChild(statCard("mail", "New inquiries", v[1], "red", "inquiries"));
      cards.appendChild(statCard("alert", "Open unanswered questions", v[2], "red", "unanswered"));
      cards.appendChild(statCard("chat", "AI guide conversations", v[3], "blue", "conversations"));
      cards.appendChild(statCard("box", "Published packages", v[4], "green", "packages"));
      cards.appendChild(statCard("help", "Approved FAQ entries", v[5], "green", "faq"));
      content.appendChild(cards);

      var chartPanel = panel("Page views, last 14 days", "chart");
      if (summary.data) {
        chartPanel.appendChild(dayChart(summary.data.daily || []));
        var more = el("button", "mini", "See full visitor report");
        more.type = "button";
        more.addEventListener("click", function () { showTab("visitors"); });
        chartPanel.appendChild(more);
      } else {
        chartPanel.appendChild(setupNotice(summary.error));
      }
      content.appendChild(chartPanel);

      var columns = el("div", "dash-cols");

      var bookingPanel = panel("Latest booking requests", "calendar");
      var bookingRows = v[7].data || [];
      if (!bookingRows.length) bookingPanel.appendChild(el("p", "form-note", "No booking requests yet."));
      else bookingPanel.appendChild(miniTable(["Received", "Name", "Trip", "Status"], bookingRows.map(function (row) {
        return [new Date(row.created_at).toLocaleDateString(), row.full_name,
          (row.activity || "") + (row.destination ? " / " + row.destination : ""), pill(row.status)];
      })));
      columns.appendChild(bookingPanel);

      var inquiryPanel = panel("Latest customer inquiries", "mail");
      var inquiryRows = v[8].data || [];
      if (!inquiryRows.length) inquiryPanel.appendChild(el("p", "form-note", "No customer inquiries yet."));
      else inquiryPanel.appendChild(miniTable(["Received", "Name", "Subject", "Status"], inquiryRows.map(function (row) {
        return [new Date(row.created_at).toLocaleDateString(), row.name, row.subject, pill(row.status)];
      })));
      columns.appendChild(inquiryPanel);

      content.appendChild(columns);
    });
  }

  function renderVisitors(content) {
    return loadSummary(VISITOR_DAYS).then(function (summary) {
      content.textContent = "";
      var head = el("div", "dash-head");
      head.appendChild(el("h2", null, "Visitors"));
      var range = el("select", "range-select");
      range.setAttribute("aria-label", "Report period");
      [[7, "Last 7 days"], [30, "Last 30 days"], [90, "Last 90 days"], [365, "Last 12 months"]].forEach(function (pair) {
        var option = el("option", null, pair[1]);
        option.value = String(pair[0]);
        if (pair[0] === VISITOR_DAYS) option.selected = true;
        range.appendChild(option);
      });
      range.addEventListener("change", function () { VISITOR_DAYS = Number(range.value); showTab("visitors"); });
      head.appendChild(range);
      content.appendChild(head);

      if (!summary.data) { content.appendChild(setupNotice(summary.error)); return; }
      var d = summary.data;

      content.appendChild(el("p", "form-note", "Anonymous counts only. Each browser is counted once per page per visit. Location is country and city, taken from the visitor's connection; no IP address is stored. Browsers with Do Not Track are not counted."));

      var cards = el("div", "dash-cards");
      cards.appendChild(statCard("eye", "Page views", d.total_views, "blue"));
      cards.appendChild(statCard("users", "Unique visitors", d.unique_visitors, "purple"));
      cards.appendChild(statCard("clock", "Page views today", d.today_views, "gold"));
      cards.appendChild(statCard("globe", "Countries", (d.countries || []).filter(function (c) { return c.name !== "Unknown"; }).length, "green"));
      cards.appendChild(statCard("chart", "All-time page views", d.all_time_views, "red"));
      content.appendChild(cards);

      if (!d.total_views) {
        content.appendChild(el("p", "notice", "No visits recorded in this period yet. Open a public page (not the admin) in a normal browser window and check back."));
      }

      var chartPanel = panel("Page views per day", "chart");
      chartPanel.appendChild(dayChart(d.daily || []));
      content.appendChild(chartPanel);

      var grid = el("div", "dash-cols");
      grid.appendChild(barList("Top countries", "globe", d.countries, d.total_views));
      grid.appendChild(barList("Top cities", "pin", d.cities, d.total_views, function (row) {
        return row.name + (row.country && row.name !== "Unknown" ? ", " + row.country : "");
      }));
      grid.appendChild(barList("Most visited pages", "file", d.pages, d.total_views, function (row) { return pageName(row.name); }));
      grid.appendChild(barList("Devices", "phone", d.devices, d.total_views, function (row) { return sentence(row.name); }));
      grid.appendChild(barList("Where visitors came from", "link", d.referrers, d.total_views));
      content.appendChild(grid);

      var recent = panel("Latest visits", "clock");
      if (!(d.recent || []).length) recent.appendChild(el("p", "form-note", "No visits yet."));
      else recent.appendChild(miniTable(["When", "Page", "Location", "Device"], d.recent.map(function (row) {
        return [new Date(row.created_at).toLocaleString(), pageName(row.page), where(row), sentence(row.device)];
      })));
      content.appendChild(recent);
    });
  }

  function fetchRows(table, order) {
    var query = client.from(table).select("*");
    if (order) query = query.order(order, { ascending: order === "sort_order" });
    else query = query.order("created_at", { ascending: false });
    return query.limit(300).then(function (result) {
      if (result.error) throw result.error;
      return result.data || [];
    });
  }

  function renderBookings(content) {
    return fetchRows("bookings").then(function (rows) {
      content.textContent = "";
      content.appendChild(el("h2", null, "Booking requests"));
      content.appendChild(el("p", "form-note", "A request is not confirmed until the team has agreed the details with the visitor."));
      if (!rows.length) return content.appendChild(el("p", null, "No booking requests yet."));
      var table = el("table");
      table.appendChild(headRow(["Received", "Name", "Contact", "Activity / destination", "Date / people", "Status", "Internal note", ""]));
      var body = el("tbody");
      rows.forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(cell(new Date(row.created_at).toLocaleString()));
        tr.appendChild(cell(row.full_name));
        tr.appendChild(cell(row.email + " \u00B7 " + row.phone));
        tr.appendChild(cell((row.activity || "") + (row.destination ? " / " + row.destination : "")));
        tr.appendChild(cell((row.tour_date || "Flexible") + " \u00B7 " + row.participants + " people"));
        var status = statusSelect(["requested", "contacted", "confirmed", "paid", "cancelled"], row.status);
        status.disabled = !canWrite();
        var statusCell = el("td"); statusCell.appendChild(status); tr.appendChild(statusCell);
        var note = el("input"); note.type = "text"; note.value = row.internal_note || ""; note.maxLength = 2000; note.disabled = !canWrite();
        var noteCell = el("td"); noteCell.appendChild(note); tr.appendChild(noteCell);
        var save = el("button", "mini", "Save"); save.type = "button"; save.hidden = !canWrite();
        save.addEventListener("click", function () {
          patch("bookings", row.id, { status: status.value, internal_note: note.value || null }, save);
        });
        var actionCell = el("td"); actionCell.appendChild(save); tr.appendChild(actionCell);
        body.appendChild(tr);
      });
      table.appendChild(body);
      content.appendChild(wrap(table));
    });
  }

  function renderInquiries(content) {
    return fetchRows("customer_inquiries").then(function (rows) {
      content.textContent = "";
      content.appendChild(el("h2", null, "Customer inquiries"));
      if (!rows.length) return content.appendChild(el("p", null, "No customer inquiries yet."));
      var table = el("table");
      table.appendChild(headRow(["Received", "Name", "Contact", "Subject", "Message", "Status", "Internal note", ""]));
      var body = el("tbody");
      rows.forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(cell(new Date(row.created_at).toLocaleString()));
        tr.appendChild(cell(row.name));
        tr.appendChild(cell(row.email + (row.phone ? " \u00B7 " + row.phone : "")));
        tr.appendChild(cell(row.subject));
        tr.appendChild(cell(row.message));
        var status = statusSelect(["new", "replied", "closed"], row.status);
        status.disabled = !canWrite();
        var statusCell = el("td"); statusCell.appendChild(status); tr.appendChild(statusCell);
        var note = el("input"); note.type = "text"; note.value = row.internal_note || ""; note.maxLength = 2000; note.disabled = !canWrite();
        var noteCell = el("td"); noteCell.appendChild(note); tr.appendChild(noteCell);
        var save = el("button", "mini", "Save"); save.type = "button"; save.hidden = !canWrite();
        save.addEventListener("click", function () {
          patch("customer_inquiries", row.id, { status: status.value, internal_note: note.value || null }, save);
        });
        var actionCell = el("td"); actionCell.appendChild(save); tr.appendChild(actionCell);
        body.appendChild(tr);
      });
      table.appendChild(body);
      content.appendChild(wrap(table));
    });
  }

  function renderContent(content, tableName) {
    var spec = SPECS[tableName];
    return fetchRows(tableName, spec.order).then(function (rows) {
      content.textContent = "";
      var header = el("div", "row-actions");
      header.style.justifyContent = "space-between";
      header.style.alignItems = "center";
      header.appendChild(el("h2", null, spec.label + "s"));
      if (canWrite()) {
        var add = el("button", "btn btn-green", "New " + spec.label.toLowerCase());
        add.type = "button";
        add.addEventListener("click", function () { editor(content, tableName, null); });
        header.appendChild(add);
      }
      content.appendChild(header);
      if (!rows.length) {
        content.appendChild(el("p", null, "Nothing here yet."));
        return;
      }
      var table = el("table");
      table.appendChild(headRow(spec.columns.concat(["Actions"])));
      var body = el("tbody");
      rows.forEach(function (row) {
        var tr = el("tr");
        spec.columns.forEach(function (column) {
          var value = row[column];
          tr.appendChild(cell(value === null || value === undefined || value === "" ?
            "\u2014" : (column.indexOf("_at") !== -1 ? new Date(value).toLocaleDateString() : String(value))));
        });
        var actions = el("div", "row-actions");
        if (canWrite()) {
          var edit = el("button", "mini", "Edit"); edit.type = "button";
          edit.addEventListener("click", function () { editor(content, tableName, row); });
          actions.appendChild(edit);
        }
        if (state.role === "owner") {
          var remove = el("button", "mini danger", "Delete"); remove.type = "button";
          remove.addEventListener("click", function () { deleteRow(tableName, row); });
          actions.appendChild(remove);
        }
        var actionCell = el("td"); actionCell.appendChild(actions); tr.appendChild(actionCell);
        body.appendChild(tr);
      });
      table.appendChild(body);
      content.appendChild(wrap(table));
    });
  }

  function editor(content, tableName, row) {
    var spec = SPECS[tableName];
    content.textContent = "";
    content.appendChild(el("h2", null, (row ? "Edit " : "New ") + spec.label.toLowerCase()));
    var form = el("form", "admin-form");
    var grid = el("div", "field-grid");
    Object.keys(spec.fields).forEach(function (name) {
      var type = spec.fields[name];
      var label = el("label", type === "long" ? "full" : "");
      label.appendChild(document.createTextNode(name.replace(/_/g, " ")));
      var input;
      var value = row && row[name] !== null && row[name] !== undefined ? row[name] : "";
      if (type === "long") {
        input = el("textarea");
        input.value = value;
        var limits = {
          body: 30000, description: 5000, answer: 4000, value: 5000, summary: 400,
          excerpt: 400, question: 400, includes: 2000
        };
        input.maxLength = limits[name] || 2000;
      } else if (type.indexOf("enum:") === 0) {
        input = el("select");
        type.slice(5).split(",").forEach(function (option) {
          var optionNode = el("option", null, option);
          optionNode.value = option;
          if (option === value) optionNode.selected = true;
          input.appendChild(optionNode);
        });
      } else if (type === "int") {
        input = el("input"); input.type = "number"; input.value = value === "" ? "0" : value;
      } else if (type === "timestamp") {
        input = el("input"); input.type = "datetime-local"; input.value = value ? toLocalInput(value) : "";
      } else {
        input = el("input"); input.type = "text"; input.value = value;
        input.maxLength = name === "slug" ? 120 : (name === "title" ? 200 : 300);
      }
      input.name = name;
      if (["title", "name", "slug", "content_key", "value", "question", "answer", "alt_text"].indexOf(name) !== -1) input.required = true;
      label.appendChild(input);
      grid.appendChild(label);
    });
    if (spec.gallery) {
      var fileLabel = el("label", "full");
      fileLabel.appendChild(document.createTextNode("Upload gallery image (JPEG, PNG, WebP or AVIF; max 5 MB)"));
      var file = el("input"); file.type = "file"; file.name = "image_file"; file.accept = "image/jpeg,image/png,image/webp,image/avif";
      fileLabel.appendChild(file);
      grid.appendChild(fileLabel);
      if (row && row.storage_path) content.appendChild(el("p", "form-note", "Current Storage image: " + row.storage_path));
    }
    form.appendChild(grid);
    var message = el("div", "admin-msg");
    var save = el("button", "btn btn-gold", "Save"); save.type = "submit"; save.style.marginTop = "18px";
    var cancel = el("button", "mini", "Cancel"); cancel.type = "button"; cancel.style.marginLeft = "10px";
    cancel.addEventListener("click", function () { showTab(currentTab(tableName)); });
    form.appendChild(save); form.appendChild(cancel); form.appendChild(message);
    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var body = {};
      Object.keys(spec.fields).forEach(function (name) {
        var input = form.elements.namedItem(name);
        var value = input.value.trim();
        if (spec.fields[name] === "int") body[name] = value === "" ? 0 : Number(value);
        else if (spec.fields[name] === "timestamp") body[name] = value ? new Date(value).toISOString() : null;
        else body[name] = value === "" ? null : value;
      });
      if (tableName === "blog_posts" && body.status === "published" && !body.published_at) body.published_at = new Date().toISOString();
      if (row && Object.prototype.hasOwnProperty.call(row, "updated_at")) body.updated_at = new Date().toISOString();
      save.disabled = true;
      saveRecord(tableName, row, body, form.elements.namedItem("image_file"))
        .then(function () { showTab(currentTab(tableName)); })
        .catch(function (error) {
          message.className = "admin-msg err";
          message.textContent = errorText(error);
          save.disabled = false;
        });
    });
    content.appendChild(form);
  }

  function saveRecord(tableName, row, body, imageInput) {
    var upload = Promise.resolve(null);
    if (tableName === "gallery_items") {
      var file = imageInput.files && imageInput.files[0];
      if (file) {
        if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
          return Promise.reject(new Error("Choose a JPEG, PNG, WebP or AVIF image smaller than 5 MB."));
        }
        var safeName = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-").slice(-100);
        var path = row && row.storage_path ? row.storage_path :
          Date.now() + "-" + Math.random().toString(36).slice(2, 10) + "-" + safeName;
        upload = client.storage.from(storageBucket).upload(path, file, {
          cacheControl: "3600", upsert: Boolean(row && row.storage_path), contentType: file.type
        }).then(function (result) {
          if (result.error) throw result.error;
          body.image_path = null;
          body.storage_path = result.data.path;
        });
      } else {
        body.image_path = body.image_path || (row && row.image_path) || null;
        body.storage_path = body.image_path ? null : ((row && row.storage_path) || null);
      }
      if (!body.image_path && !body.storage_path) return Promise.reject(new Error("Choose a gallery image or enter an existing assets/images/ path."));
    }
    return upload.then(function () {
      var query = row ? client.from(tableName).update(body).eq("id", row.id) : client.from(tableName).insert(body);
      return query.then(function (result) {
        if (result.error) throw result.error;
      });
    });
  }

  function deleteRow(tableName, row) {
    var spec = SPECS[tableName];
    if (!window.confirm("Delete this " + spec.label.toLowerCase() + " permanently?")) return;
    client.from(tableName).delete().eq("id", row.id).then(function (result) {
      if (result.error) throw result.error;
      if (tableName === "gallery_items" && row.storage_path) {
        return client.storage.from(storageBucket).remove([row.storage_path]).then(function (storageResult) {
          if (storageResult.error) throw new Error("The record was deleted, but its Storage image could not be removed: " + errorText(storageResult.error));
        });
      }
    }).then(function () {
      showTab(currentTab(tableName));
    }).catch(function (error) {
      window.alert(errorText(error));
    });
  }

  function renderUnanswered(content) {
    return fetchRows("unanswered_questions").then(function (rows) {
      content.textContent = "";
      content.appendChild(el("h2", null, "Unanswered questions"));
      content.appendChild(el("p", "form-note", "Questions escalated by the optional AI guide. Add a verified FAQ entry, then mark the question answered."));
      if (!rows.length) return content.appendChild(el("p", null, "No unanswered questions yet."));
      var table = el("table");
      table.appendChild(headRow(["Received", "Question", "Status", "Internal note", ""]));
      var body = el("tbody");
      rows.forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(cell(new Date(row.created_at).toLocaleString()));
        tr.appendChild(cell(row.question));
        var status = statusSelect(["open", "escalated", "answered", "dismissed"], row.status);
        status.disabled = !canWrite();
        var statusCell = el("td"); statusCell.appendChild(status); tr.appendChild(statusCell);
        var note = el("input"); note.type = "text"; note.value = row.admin_notes || ""; note.maxLength = 2000; note.disabled = !canWrite();
        var noteCell = el("td"); noteCell.appendChild(note); tr.appendChild(noteCell);
        var save = el("button", "mini", "Save"); save.type = "button"; save.hidden = !canWrite();
        save.addEventListener("click", function () { patch("unanswered_questions", row.id, { status: status.value, admin_notes: note.value || null }, save); });
        var actionCell = el("td"); actionCell.appendChild(save); tr.appendChild(actionCell);
        body.appendChild(tr);
      });
      table.appendChild(body);
      content.appendChild(wrap(table));
    });
  }

  function renderConversations(content) {
    return fetchRows("conversations").then(function (rows) {
      content.textContent = "";
      content.appendChild(el("h2", null, "Conversations"));
      content.appendChild(el("p", "form-note", "Most recent first. Message text remains restricted to authenticated administrators."));
      if (!rows.length) return content.appendChild(el("p", null, "No conversations yet."));
      var table = el("table");
      table.appendChild(headRow(["Started", "Page", "Conversation ID"]));
      var body = el("tbody");
      rows.slice(0, 100).forEach(function (row) {
        var tr = el("tr");
        tr.appendChild(cell(new Date(row.created_at).toLocaleString()));
        tr.appendChild(cell(row.page_path || "\u2014"));
        tr.appendChild(cell(row.id));
        body.appendChild(tr);
      });
      table.appendChild(body);
      content.appendChild(wrap(table));
    });
  }

  function renderSync(content) {
    return client.from("instagram_sync_status").select("*").eq("id", 1).maybeSingle().then(function (result) {
      if (result.error) throw result.error;
      var status = result.data || {};
      content.textContent = "";
      content.appendChild(el("h2", null, "Instagram synchronisation"));
      var rows = [
        ["Token status", status.token_status || "unknown"],
        ["Last successful sync", status.last_success_at ? new Date(status.last_success_at).toLocaleString() : "Not yet"],
        ["Last attempt", status.last_attempt_at ? new Date(status.last_attempt_at).toLocaleString() : "Not yet"],
        ["Posts stored", String(status.posts_stored || 0)],
        ["Last error", status.last_error ? (status.last_error_code ? "Code " + status.last_error_code + ": " : "") + status.last_error : "None"]
      ];
      var table = el("table"); var body = el("tbody");
      rows.forEach(function (pair) {
        var tr = el("tr"); tr.appendChild(cell(pair[0])); tr.appendChild(cell(pair[1])); body.appendChild(tr);
      });
      table.appendChild(body); content.appendChild(wrap(table));
      if (status.token_status === "expired") content.appendChild(el("p", "admin-msg err", "The Instagram access token has expired. Renew it in Meta and update the optional sync service."));
    });
  }

  function renderSettings(content) {
    return client.from("site_settings").select("key,value").then(function (result) {
      if (result.error) throw result.error;
      content.textContent = "";
      content.appendChild(el("h2", null, "Business settings"));
      content.appendChild(el("p", "form-note", "These values are public on the website. Do not enter passwords, tokens or other secrets."));
      var current = {};
      (result.data || []).forEach(function (row) { current[row.key] = row.value; });
      var form = el("form", "admin-form");
      var grid = el("div", "field-grid");
      var keys = [["business_email", "Business email"], ["business_phone", "Phone"], ["business_address", "Address / location"], ["whatsapp_number", "WhatsApp number (digits only)"]];
      keys.forEach(function (pair) {
        var label = el("label", pair[0] === "business_address" ? "full" : "");
        label.appendChild(document.createTextNode(pair[1]));
        var input = el("input"); input.name = pair[0]; input.value = current[pair[0]] || ""; input.maxLength = 300;
        label.appendChild(input); grid.appendChild(label);
      });
      form.appendChild(grid);
      var message = el("div", "admin-msg");
      var save = el("button", "btn btn-gold", "Save settings"); save.type = "submit"; save.style.marginTop = "18px"; save.disabled = !canWrite();
      form.appendChild(save); form.appendChild(message);
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        save.disabled = true;
        Promise.all(keys.map(function (pair) {
          return client.from("site_settings").upsert({
            key: pair[0], value: form.elements.namedItem(pair[0]).value.trim(), updated_at: new Date().toISOString()
          }, { onConflict: "key" }).then(function (response) {
            if (response.error) throw response.error;
          });
        })).then(function () {
          message.className = "admin-msg ok"; message.textContent = "Settings saved.";
        }).catch(function (error) {
          message.className = "admin-msg err"; message.textContent = errorText(error);
        }).then(function () { save.disabled = !canWrite(); });
      });
      content.appendChild(form);
    });
  }

  /* ---- Page backgrounds: stored in site_settings as bg_<page> (JSON text) ---- */
  var BG_PAGES = [
    ["all", "All pages (default)"], ["index", "Home"], ["about", "About"], ["activities", "Activities"],
    ["destinations", "Destinations"], ["packages", "Packages"], ["accommodation", "Accommodation"],
    ["gallery", "Gallery"], ["blog", "Blog"], ["article", "Blog article"], ["contact", "Contact"],
    ["hiking", "Hiking"], ["game-drive", "Game drive"], ["lake-malawi", "Lake Malawi"],
    ["instagram", "Instagram"], ["privacy", "Privacy"], ["terms", "Terms"], ["404", "404 page"]
  ];
  var BG_IMAGE_RE = /^assets\/images\/[A-Za-z0-9][A-Za-z0-9._-]{0,180}\.(?:avif|gif|jpe?g|png|svg|webp)$/i;

  function parseBg(value) {
    if (value && typeof value === "object") return value;
    try { return JSON.parse(value) || {}; } catch (e) { return {}; }
  }

  function saveBg(key, data) {
    return client.from("site_settings").upsert({
      key: "bg_" + key, value: JSON.stringify(data), updated_at: new Date().toISOString()
    }, { onConflict: "key" }).then(function (r) { if (r.error) throw r.error; });
  }

  function renderBackgrounds(content) {
    var keys = BG_PAGES.map(function (page) { return "bg_" + page[0]; });
    return client.from("site_settings").select("key,value").in("key", keys).then(function (result) {
      if (result.error) throw result.error;
      var saved = {};
      (result.data || []).forEach(function (row) { saved[row.key] = parseBg(row.value); });
      content.textContent = "";
      content.appendChild(el("h2", null, "Page backgrounds"));
      content.appendChild(el("p", "form-note", "Set a colour and/or image for each page. A page's own setting overrides \"All pages\". Images: JPEG, PNG, WebP or AVIF, max 5 MB."));
      BG_PAGES.forEach(function (page) {
        content.appendChild(backgroundRow(page[0], page[1], saved["bg_" + page[0]] || {}));
      });
    });
  }

  function backgroundRow(key, label, current) {
    var box = el("div");
    box.style.cssText = "border:1.5px solid var(--line);border-radius:12px;padding:16px;margin-top:14px";
    box.appendChild(el("strong", null, label));
    if (key !== "all") {
      var open = el("a", "card-link", "  Open page \u2197");
      open.href = key + ".html"; open.target = "_blank"; open.rel = "noopener";
      box.appendChild(open);
    }
    var form = el("div", "admin-form");
    var grid = el("div", "field-grid");

    var colorLabel = el("label");
    colorLabel.appendChild(document.createTextNode("Background colour"));
    var color = el("input"); color.type = "color";
    color.value = /^#[0-9a-f]{6}$/i.test(current.color || "") ? current.color : "#ffffff";
    colorLabel.appendChild(color);
    grid.appendChild(colorLabel);

    var useLabel = el("label");
    useLabel.style.cssText = "display:flex;align-items:center;gap:8px;align-self:end";
    var useColor = el("input"); useColor.type = "checkbox"; useColor.style.width = "auto";
    useColor.checked = Boolean(current.color);
    useLabel.appendChild(useColor);
    useLabel.appendChild(document.createTextNode("Use this colour"));
    grid.appendChild(useLabel);

    var pathLabel = el("label");
    pathLabel.appendChild(document.createTextNode("Image path (assets/images/...)"));
    var imagePath = el("input"); imagePath.type = "text"; imagePath.maxLength = 200;
    imagePath.value = current.image_path || "";
    pathLabel.appendChild(imagePath);
    grid.appendChild(pathLabel);

    var fileLabel = el("label");
    fileLabel.appendChild(document.createTextNode("Or upload an image"));
    var fileInput = el("input"); fileInput.type = "file";
    fileInput.accept = "image/jpeg,image/png,image/webp,image/avif";
    fileLabel.appendChild(fileInput);
    grid.appendChild(fileLabel);

    var removeImg = el("input"); removeImg.type = "checkbox"; removeImg.style.width = "auto";
    if (current.image_path || current.storage_path) {
      var removeLabel = el("label", "full");
      removeLabel.style.cssText = "display:flex;align-items:center;gap:8px";
      removeLabel.appendChild(removeImg);
      removeLabel.appendChild(document.createTextNode("Remove the current image"));
      grid.appendChild(removeLabel);
    }
    form.appendChild(grid);

    var msg = el("div", "admin-msg");
    var save = el("button", "btn btn-gold", "Save"); save.type = "button"; save.style.marginTop = "14px";
    var reset = el("button", "mini", "Reset"); reset.type = "button"; reset.style.marginLeft = "10px";
    if (!canWrite()) { save.hidden = true; reset.hidden = true; }
    form.appendChild(save); form.appendChild(reset); form.appendChild(msg);

    function fail(text) { msg.className = "admin-msg err"; msg.textContent = text; }

    save.addEventListener("click", function () {
      var data = {};
      if (useColor.checked) data.color = color.value;
      var path = imagePath.value.trim();
      var file = fileInput.files && fileInput.files[0];
      var upload = Promise.resolve();
      if (file) {
        if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type) || file.size > 5 * 1024 * 1024) {
          return fail("Choose a JPEG, PNG, WebP or AVIF image smaller than 5 MB.");
        }
        var safe = file.name.toLowerCase().replace(/[^a-z0-9._-]/g, "-").slice(-80);
        var storagePath = "backgrounds/" + key + "-" + Date.now() + "-" + safe;
        upload = client.storage.from(storageBucket).upload(storagePath, file, {
          cacheControl: "3600", contentType: file.type
        }).then(function (r) { if (r.error) throw r.error; data.storage_path = r.data.path; });
      } else if (path && !removeImg.checked) {
        if (!BG_IMAGE_RE.test(path) || path.indexOf("..") !== -1) {
          return fail("Image path must look like assets/images/photo.jpg");
        }
        data.image_path = path;
      } else if (current.storage_path && !removeImg.checked) {
        data.storage_path = current.storage_path;
      }
      save.disabled = true;
      upload.then(function () { return saveBg(key, data); })
        .then(function () { showTab("backgrounds"); })
        .catch(function (error) { fail(errorText(error)); save.disabled = false; });
    });

    reset.addEventListener("click", function () {
      if (!window.confirm("Remove the background for " + label + "?")) return;
      saveBg(key, {}).then(function () { showTab("backgrounds"); })
        .catch(function (error) { fail(errorText(error)); });
    });

    box.appendChild(form);
    return box;
  }

  function patch(table, id, body, button) {
    button.disabled = true;
    if (Object.prototype.hasOwnProperty.call(body, "updated_at")) body.updated_at = new Date().toISOString();
    client.from(table).update(body).eq("id", id).then(function (result) {
      if (result.error) throw result.error;
      button.textContent = "Saved";
      refreshBadges();
      window.setTimeout(function () { button.textContent = "Save"; button.disabled = false; }, 1200);
    }).catch(function (error) {
      window.alert(errorText(error));
      button.disabled = false;
    });
  }

  function canWrite() {
    return state.role === "owner" || state.role === "editor";
  }

  function currentTab(table) {
    var map = {
      packages: "packages", accommodation: "accommodation", destinations: "destinations",
      activities: "activities", gallery_items: "gallery", website_content: "website-content",
      blog_posts: "blog", faq_entries: "faq"
    };
    return map[table] || "overview";
  }

  function statusSelect(options, value) {
    var select = el("select");
    options.forEach(function (option) {
      var node = el("option", null, option); node.value = option; node.selected = option === value;
      select.appendChild(node);
    });
    return select;
  }

  function headRow(labels) {
    var row = el("tr");
    labels.forEach(function (label) { row.appendChild(el("th", null, label)); });
    var head = el("thead"); head.appendChild(row);
    return head;
  }

  function cell(value) {
    return el("td", null, value === null || value === undefined ? "" : String(value));
  }

  function wrap(node) {
    var wrapper = el("div", "table-wrap");
    wrapper.style.overflowX = "auto";
    wrapper.appendChild(node);
    return wrapper;
  }

  function toLocalInput(value) {
    var date = new Date(value);
    if (isNaN(date)) return "";
    var pad = function (number) { return (number < 10 ? "0" : "") + number; };
    return date.getFullYear() + "-" + pad(date.getMonth() + 1) + "-" + pad(date.getDate()) +
      "T" + pad(date.getHours()) + ":" + pad(date.getMinutes());
  }

  if (!client) {
    $("login-msg").textContent = window.moyendaSupabaseConfigError ?
      errorText(window.moyendaSupabaseConfigError) :
      "Supabase is not configured. Set the project URL and public key in assets/js/app.js.";
  } else {
    client.auth.onAuthStateChange(function (event, session) {
      if (event === "SIGNED_OUT") {
        showLogin("Your Supabase session has ended. Please sign in again.");
      } else if (event === "TOKEN_REFRESHED" && session) {
        window.setTimeout(function () {
          verifyAdmin(session).catch(function () {
            showLogin("Your admin access could not be verified. Please sign in again.");
          });
        }, 0);
      }
    });
    client.auth.getSession().then(function (result) {
      if (result.error) throw result.error;
      if (result.data.session) return verifyAdmin(result.data.session);
    }).catch(function (error) {
      showLogin("Could not verify your session: " + errorText(error));
    });
  }

  var extra = document.createElement("script");
  extra.src = "assets/js/admin-extra.js?v=2";
  document.head.appendChild(extra);
})();
