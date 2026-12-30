// ==UserScript==
// @name         MusicBrainz: Always Show and Sort All Releases by Year
// @namespace    https://musicbrainz.org/
// @version      2026-12-30.1816
// @description  Automatically forces ?all=1&va=0 on artist pages and sorts release group tables by year.
// @downloadURL  https://github.com/Lotheric/metabrainz-userscripts/raw/refs/heads/main/MusicBrainz_Always_Show_and_Sort_All_Releases_by_Year.user.js
// @updateURL    https://github.com/Lotheric/metabrainz-userscripts/raw/refs/heads/main/MusicBrainz_Always_Show_and_Sort_All_Releases_by_Year.user.js
// @author       Lotheric
// @tag          ai-created
// @icon         https://community.metabrainz.org/user_avatar/community.metabrainz.org/lotheric/288/88429_2.png
// @match        https://musicbrainz.org/artist/*
// @match        https://beta.musicbrainz.org/artist/*
// @grant        none
// @run-at       document-idle
// ==/UserScript==

(function () {
  "use strict";

  // --- Auto-Redirect Logic ---
  var path = window.location.pathname;
  var isArtistMainPage = /^\/artist\/[a-f0-9-]{36}\/?$/i.test(path);

  if (isArtistMainPage) {
    var search = window.location.search;
    if (search.indexOf("all=1") === -1 || search.indexOf("va=0") === -1) {
      window.location.href = path + "?all=1&va=0";
      return;
    }
  }

  // --- Config ---
  var SORT_DIRECTION = "asc";
  var UNKNOWN_YEAR_POSITION = "bottom";

  // --- Sorting Functions ---
  function parseYear(text) {
    var match = (text || "").match(/\b(1[0-9]{3}|20[0-9]{2})\b/);
    return match ? parseInt(match[1], 10) : null;
  }

  function findYearColumnIndex(table) {
    var thead = table.querySelector("thead");
    if (!thead) return 0;

    var headers = thead.querySelectorAll("th, td");
    for (var i = 0; i < headers.length; i++) {
      var text = headers[i].textContent.trim().toLowerCase();
      if (text === "year" || text === "année" || text === "año" || text === "jahr") return i;
    }
    return 0;
  }

  function getCellText(tr, colIndex) {
    var cells = tr.querySelectorAll("td, th");
    if (!cells.length) return null;

    var logicalCol = 0;
    for (var i = 0; i < cells.length; i++) {
      var cell = cells[i];
      var span = parseInt(cell.getAttribute("colspan") || "1", 10);
      if (colIndex >= logicalCol && colIndex < logicalCol + span) {
        return cell.textContent;
      }
      logicalCol += span;
    }
    return cells[0].textContent;
  }

  function sortTbody(tbody, yearColIndex) {
    var allRows = tbody.querySelectorAll(":scope > tr");
    if (allRows.length < 2) return;

    var dataRows = [];
    var headerRows = [];

    for (var i = 0; i < allRows.length; i++) {
      if (allRows[i].querySelector("th")) {
        headerRows.push(allRows[i]);
      } else {
        dataRows.push(allRows[i]);
      }
    }

    if (dataRows.length < 2) return;

    var nullSentinel = SORT_DIRECTION === "asc" ? Infinity : -Infinity;
    if (UNKNOWN_YEAR_POSITION === "top") {
      nullSentinel = SORT_DIRECTION === "asc" ? -Infinity : Infinity;
    }

    dataRows.sort(function (a, b) {
      var ya = parseYear(getCellText(a, yearColIndex));
      if (ya === null) ya = nullSentinel;

      var yb = parseYear(getCellText(b, yearColIndex));
      if (yb === null) yb = nullSentinel;

      return SORT_DIRECTION === "asc" ? ya - yb : yb - ya;
    });

    for (var j = 0; j < headerRows.length; j++) {
      tbody.appendChild(headerRows[j]);
    }
    for (var k = 0; k < dataRows.length; k++) {
      tbody.appendChild(dataRows[k]);
    }
  }

  function sortAllSections() {
    var tables = document.querySelectorAll("table.tbl");
    if (tables.length === 0) return;

    for (var i = 0; i < tables.length; i++) {
      var table = tables[i];
      var yearColIndex = findYearColumnIndex(table);

      var tbodies = table.querySelectorAll("tbody");
      for (var j = 0; j < tbodies.length; j++) {
        sortTbody(tbodies[j], yearColIndex);
      }
    }
  }

  // --- Execution ---
  var debounceTimer;
  sortAllSections();

  var observer = new MutationObserver(function (mutations) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function () {
      let relevantChange = false;
      for (let mutation of mutations) {
        if (mutation.type === 'childList') {
          for (let node of mutation.addedNodes) {
            if (node.nodeType === Node.ELEMENT_NODE) {
              if (node.matches('table.tbl') || node.querySelector('table.tbl')) {
                relevantChange = true;
                break;
              }
            }
          }
          if (relevantChange) break;
        }
      }

      if (relevantChange) {
        sortAllSections();
      }
    }, 150);
  });

  const targetNode = document.getElementById("content") || document.body;
  observer.observe(targetNode, { childList: true, subtree: true });

})();
