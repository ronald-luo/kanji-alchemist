class KanjiAlchemy {
  constructor() {
    this.kanjiData = null;
    this.discoveredKanji = new Set();
    this.workspaceKanji = new Map(); // Track kanji in workspace with their positions
    this.totalDiscoverable = 0;
    this.draggedElement = null;
    this.dragOffset = { x: 0, y: 0 };

    // Starting elemental kanji - these are the base elements players begin with
    this.elementalKanji = {
      nature: ["水", "氵", "火", "灬", "土", "士", "木", "艹", "山", "石"], // nature elements
      human: ["人", "口", "目", "手", "心", "女", "子", "大", "小"], // human & body
      time: ["日", "月", "一", "上", "下"], // time & position
      objects: ["金", "釒", "刀", "車", "門", "糸"], // tools & objects
      food: ["米", "田", "竹"], // agriculture & food
    };

    this.init();
  }

  async init() {
    try {
      const response = await fetch("kanji.json");
      this.kanjiData = await response.json();

      // Calculate total discoverable kanji (excluding starting elements)
      const startingSet = new Set(Object.values(this.elementalKanji).flat());
      this.totalDiscoverable =
        Object.keys(this.kanjiData).length - startingSet.size;

      this.setupElements();
      this.setupWorkspace();
      this.updateStats();

      console.log(
        "Kanji Alchemy initialized with",
        Object.keys(this.kanjiData).length,
        "kanji"
      );
    } catch (error) {
      console.error("Failed to load kanji data:", error);
    }
  }

  setupElements() {
    // Add starting elemental kanji to their respective sections
    Object.entries(this.elementalKanji).forEach(([element, kanjis]) => {
      const container = document.getElementById(`${element}-elements`);
      kanjis.forEach((kanjiChar) => {
        const kanjiInfo = this.findKanjiInfo(kanjiChar);
        if (kanjiInfo) {
          const elementDiv = this.createCollectionKanjiElement(
            kanjiChar,
            kanjiInfo.meaning,
            true
          );
          container.appendChild(elementDiv);
        }
      });
    });
  }

  findKanjiInfo(kanjiChar) {
    for (const [id, kanji] of Object.entries(this.kanjiData)) {
      if (kanji.kanji === kanjiChar) {
        return kanji;
      }
    }
    return null;
  }

  createCollectionKanjiElement(kanjiChar, meaning, isStarting = false) {
    const div = document.createElement("div");
    div.className = "kanji-element";
    if (isStarting) div.classList.add("discovered");
    div.textContent = kanjiChar;
    div.draggable = true;
    div.dataset.kanji = kanjiChar;
    div.dataset.meaning = meaning;

    // Add tooltip
    const tooltip = document.createElement("div");
    tooltip.className = "tooltip";
    tooltip.textContent = meaning;
    div.appendChild(tooltip);

    // Setup drag events for collection elements
    div.addEventListener("dragstart", (e) => {
      e.dataTransfer.setData("text/plain", kanjiChar);
      e.dataTransfer.setData("meaning", meaning);
      e.target.style.opacity = "0.5";
    });

    div.addEventListener("dragend", (e) => {
      e.target.style.opacity = "1";
    });

    return div;
  }

  setupWorkspace() {
    const workspace = document.getElementById("workspace");

    // Make workspace a drop zone
    workspace.addEventListener("dragover", (e) => {
      e.preventDefault();
      workspace.style.borderColor = "#00ff7f";
    });

    workspace.addEventListener("dragleave", (e) => {
      // Only change border if we're leaving the workspace entirely
      if (!workspace.contains(e.relatedTarget)) {
        workspace.style.borderColor = "#ffd700";
      }
    });

    workspace.addEventListener("drop", (e) => {
      e.preventDefault();
      workspace.style.borderColor = "#ffd700";

      const kanji = e.dataTransfer.getData("text/plain");
      const meaning = e.dataTransfer.getData("meaning");

      if (kanji) {
        // Get drop position relative to workspace
        const workspaceRect = workspace.getBoundingClientRect();
        const x = e.clientX - workspaceRect.left - 30; // Center the kanji
        const y = e.clientY - workspaceRect.top - 30;

        // Check if dropped on existing kanji
        const targetKanji = this.getKanjiAtPosition(x + 30, y + 30);

        if (targetKanji && targetKanji.dataset.kanji !== kanji) {
          // Attempt combination
          this.attemptCombination(
            kanji,
            targetKanji.dataset.kanji,
            targetKanji
          );
        } else {
          // Place new kanji in workspace
          this.placeKanjiInWorkspace(kanji, meaning, x, y);
        }
      }
    });

    // Setup mouse events for workspace kanji manipulation
    workspace.addEventListener("mousedown", (e) => {
      if (e.target.classList.contains("workspace-kanji")) {
        this.startDragWorkspaceKanji(e);
      }
    });

    document.addEventListener("mousemove", (e) => {
      if (this.draggedElement) {
        this.dragWorkspaceKanji(e);
      }
    });

    document.addEventListener("mouseup", (e) => {
      if (this.draggedElement) {
        this.endDragWorkspaceKanji(e);
      }
    });

    // Right-click to remove kanji
    workspace.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      if (e.target.classList.contains("workspace-kanji")) {
        this.removeKanjiFromWorkspace(e.target);
      }
    });
  }

  placeKanjiInWorkspace(kanji, meaning, x, y, isNewDiscovery = false) {
    const workspace = document.getElementById("workspace");
    const kanjiElement = document.createElement("div");

    kanjiElement.className = "workspace-kanji";
    kanjiElement.textContent = kanji;
    kanjiElement.dataset.kanji = kanji;
    kanjiElement.dataset.meaning = meaning;
    kanjiElement.style.left = `${Math.max(
      0,
      Math.min(x, workspace.clientWidth - 60)
    )}px`;
    kanjiElement.style.top = `${Math.max(
      80,
      Math.min(y, workspace.clientHeight - 60)
    )}px`;
    kanjiElement.title = meaning;

    workspace.appendChild(kanjiElement);

    // Store in workspace map
    this.workspaceKanji.set(kanjiElement, { kanji, meaning, x, y });

    // Add entrance animation
    if (isNewDiscovery) {
      // Special animation for newly discovered kanji
      kanjiElement.style.transform = "scale(0) rotate(0deg)";
      kanjiElement.style.background = "rgba(0, 255, 127, 0.3)";
      kanjiElement.style.borderColor = "#00ff7f";
      kanjiElement.style.boxShadow = "0 0 20px rgba(0, 255, 127, 0.8)";

      setTimeout(() => {
        kanjiElement.style.transform = "scale(1.2) rotate(360deg)";
        setTimeout(() => {
          kanjiElement.style.transform = "scale(1) rotate(360deg)";
          kanjiElement.style.background = "rgba(255, 255, 255, 0.1)";
          kanjiElement.style.borderColor = "#ffd700";
          kanjiElement.style.boxShadow = "";
        }, 300);
      }, 10);
    } else {
      // Normal entrance animation
      kanjiElement.style.transform = "scale(0)";
      setTimeout(() => {
        kanjiElement.style.transform = "scale(1)";
      }, 10);
    }
  }

  getKanjiAtPosition(x, y) {
    const workspace = document.getElementById("workspace");
    const workspaceKanjis = workspace.querySelectorAll(".workspace-kanji");

    for (const kanjiEl of workspaceKanjis) {
      const rect = kanjiEl.getBoundingClientRect();
      const workspaceRect = workspace.getBoundingClientRect();

      const relativeX = rect.left - workspaceRect.left;
      const relativeY = rect.top - workspaceRect.top;

      if (
        x >= relativeX &&
        x <= relativeX + 60 &&
        y >= relativeY &&
        y <= relativeY + 60
      ) {
        return kanjiEl;
      }
    }
    return null;
  }

  startDragWorkspaceKanji(e) {
    this.draggedElement = e.target;
    this.draggedElement.classList.add("dragging");

    const rect = this.draggedElement.getBoundingClientRect();
    this.dragOffset.x = e.clientX - rect.left;
    this.dragOffset.y = e.clientY - rect.top;

    e.preventDefault();
  }

  dragWorkspaceKanji(e) {
    if (!this.draggedElement) return;

    const workspace = document.getElementById("workspace");
    const workspaceRect = workspace.getBoundingClientRect();

    const x = e.clientX - workspaceRect.left - this.dragOffset.x;
    const y = e.clientY - workspaceRect.top - this.dragOffset.y;

    this.draggedElement.style.left = `${Math.max(
      0,
      Math.min(x, workspace.clientWidth - 60)
    )}px`;
    this.draggedElement.style.top = `${Math.max(
      80,
      Math.min(y, workspace.clientHeight - 60)
    )}px`;

    // Highlight potential drop targets
    this.highlightDropTargets(e.clientX, e.clientY);
  }

  highlightDropTargets(clientX, clientY) {
    const workspace = document.getElementById("workspace");
    const workspaceKanjis = workspace.querySelectorAll(
      ".workspace-kanji:not(.dragging)"
    );

    workspaceKanjis.forEach((kanji) => {
      kanji.classList.remove("drop-target");

      const rect = kanji.getBoundingClientRect();
      const distance = Math.sqrt(
        Math.pow(clientX - (rect.left + rect.width / 2), 2) +
          Math.pow(clientY - (rect.top + rect.height / 2), 2)
      );

      if (distance < 50) {
        // 50px proximity for drop target
        kanji.classList.add("drop-target");
      }
    });
  }

  endDragWorkspaceKanji(e) {
    if (!this.draggedElement) return;

    this.draggedElement.classList.remove("dragging");

    // Check for collision with other kanji
    const workspace = document.getElementById("workspace");
    const workspaceRect = workspace.getBoundingClientRect();
    const x = e.clientX - workspaceRect.left;
    const y = e.clientY - workspaceRect.top;

    const targetKanji = this.getKanjiAtPosition(x, y);

    if (targetKanji && targetKanji !== this.draggedElement) {
      // Attempt combination
      this.attemptCombination(
        this.draggedElement.dataset.kanji,
        targetKanji.dataset.kanji,
        targetKanji
      );
    }

    // Clear drop target highlights
    workspace.querySelectorAll(".drop-target").forEach((el) => {
      el.classList.remove("drop-target");
    });

    this.draggedElement = null;
  }

  removeKanjiFromWorkspace(kanjiElement) {
    kanjiElement.style.transform = "scale(0)";
    setTimeout(() => {
      if (kanjiElement.parentNode) {
        kanjiElement.parentNode.removeChild(kanjiElement);
      }
      this.workspaceKanji.delete(kanjiElement);
    }, 200);
  }

  attemptCombination(kanji1, kanji2, targetElement) {
    if (kanji1 === kanji2) return; // Can't combine with itself

    const resultKanji = this.findCombinationResult(kanji1, kanji2);

    if (resultKanji) {
      // Get the position of the target element before removing it
      const targetRect = targetElement.getBoundingClientRect();
      const workspace = document.getElementById("workspace");
      const workspaceRect = workspace.getBoundingClientRect();
      const targetX = targetRect.left - workspaceRect.left;
      const targetY = targetRect.top - workspaceRect.top;

      this.showCombinationResult(resultKanji, targetElement);
      this.discoverKanji(resultKanji);

      // Remove the target kanji from workspace
      this.removeKanjiFromWorkspace(targetElement);

      // If draggedElement exists, remove it too
      if (this.draggedElement) {
        this.removeKanjiFromWorkspace(this.draggedElement);
        this.draggedElement = null;
      }

      // Place the new discovered kanji at the target position
      setTimeout(() => {
        this.placeKanjiInWorkspace(
          resultKanji.kanji,
          resultKanji.meaning,
          targetX,
          targetY,
          true // Mark as new discovery for special animation
        );
      }, 500); // Small delay to let the removal animation complete
    } else {
      this.showFailedCombination(targetElement);
    }
  }

  showCombinationResult(kanji, targetElement) {
    const resultDisplay = document.getElementById("result-display");
    const resultKanji = document.getElementById("result-kanji");
    const resultMeaning = document.getElementById("result-meaning");

    resultKanji.textContent = kanji.kanji;
    resultKanji.className = "result-kanji discovery-animation";
    resultMeaning.textContent = kanji.meaning;

    resultDisplay.style.display = "block";

    // Play discovery effect
    this.playDiscoveryEffect();

    setTimeout(() => {
      resultDisplay.style.display = "none";
    }, 3000);
  }

  showFailedCombination(targetElement) {
    // Shake animation for failed combination
    targetElement.style.animation = "shake 0.5s ease-in-out";
    setTimeout(() => {
      targetElement.style.animation = "";
    }, 500);
  }

  findCombinationResult(element1, element2) {
    // Priority 1: Look for kanji that literally contain both elements
    const directCombination = this.findDirectCombination(element1, element2);
    if (directCombination) return directCombination;

    // Priority 2: Look for known logical combinations
    const logicalCombination = this.findLogicalCombination(element1, element2);
    if (logicalCombination) return logicalCombination;

    // Priority 3: Use relationship data as fallback
    return this.findRelationshipCombination(element1, element2);
  }

  findDirectCombination(element1, element2) {
    // Find kanji that literally contain both elements as substrings
    for (const [id, kanji] of Object.entries(this.kanjiData)) {
      if (
        this.discoveredKanji.has(kanji.kanji) ||
        Object.values(this.elementalKanji).flat().includes(kanji.kanji)
      ) {
        continue;
      }

      const kanjiText = kanji.kanji;
      if (kanjiText.includes(element1) && kanjiText.includes(element2)) {
        return kanji;
      }
    }
    return null;
  }

  findLogicalCombination(element1, element2) {
    // Predefined logical combinations based on meaning
    const logicalPairs = {
      // Nature combinations
      水火: ["湯", "蒸"], // water + fire = hot water, steam
      火木: ["焼", "燃"], // fire + wood = burn
      土水: ["泥", "池"], // earth + water = mud, pond
      木土: ["植", "林"], // wood + earth = plant, forest
      山水: ["川", "渓"], // mountain + water = river, valley
      日月: ["明", "時"], // sun + moon = bright, time

      // Human combinations
      人口: ["名", "語"], // person + mouth = name, word
      人心: ["愛", "想"], // person + heart = love, think
      目心: ["見", "感"], // eye + heart = see, feel
      手工: ["作", "技"], // hand + craft = make, skill
      女子: ["母", "姉"], // woman + child = mother, sister

      // Object combinations
      金火: ["鉄", "鍛"], // metal + fire = iron, forge
      刀手: ["切", "剣"], // sword + hand = cut, blade
      糸手: ["織", "編"], // thread + hand = weave, knit

      // Food combinations
      米水: ["粥", "酒"], // rice + water = porridge, sake
      田土: ["畑", "農"], // field + earth = farm, agriculture

      // Time/position
      日一: ["旦", "昨"], // sun + one = dawn, yesterday
      月一: ["朔", "夜"], // moon + one = new moon, night
      上下: ["中", "間"], // up + down = middle, between
    };

    // Try both orders
    const key1 = element1 + element2;
    const key2 = element2 + element1;

    const possibleResults = logicalPairs[key1] || logicalPairs[key2];
    if (possibleResults) {
      for (const targetKanji of possibleResults) {
        const kanjiInfo = this.findKanjiInfo(targetKanji);
        if (kanjiInfo && !this.discoveredKanji.has(kanjiInfo.kanji)) {
          return kanjiInfo;
        }
      }
    }

    return null;
  }

  findRelationshipCombination(element1, element2) {
    // Use the original relationship-based algorithm as fallback
    const element1Info = this.findKanjiInfo(element1);
    const element2Info = this.findKanjiInfo(element2);

    if (!element1Info || !element2Info) return null;

    const element1Relatives = new Set(element1Info.relatives || []);
    const element2Relatives = new Set(element2Info.relatives || []);

    // Find kanji that are related to both elements
    for (const [id, kanji] of Object.entries(this.kanjiData)) {
      if (
        this.discoveredKanji.has(kanji.kanji) ||
        Object.values(this.elementalKanji).flat().includes(kanji.kanji)
      ) {
        continue;
      }

      const kanjiText = kanji.kanji;
      const containsElement1 =
        this.sharesSimilarComponents(element1, kanjiText) ||
        element1Relatives.has(id);
      const containsElement2 =
        this.sharesSimilarComponents(element2, kanjiText) ||
        element2Relatives.has(id);

      if (containsElement1 && containsElement2) {
        return kanji;
      }
    }

    // Final fallback: any related kanji
    const allRelatives = [...element1Relatives, ...element2Relatives];
    for (const relativeId of allRelatives) {
      if (
        this.kanjiData[relativeId] &&
        !this.discoveredKanji.has(this.kanjiData[relativeId].kanji) &&
        !Object.values(this.elementalKanji)
          .flat()
          .includes(this.kanjiData[relativeId].kanji)
      ) {
        return this.kanjiData[relativeId];
      }
    }

    return null;
  }

  sharesSimilarComponents(element, kanjiText) {
    // Simple heuristic to check if kanji shares components
    const elementRadicals = {
      水: ["氵", "水"],
      火: ["灬", "火"],
      土: ["土", "士"],
      木: ["木", "艹"],
      金: ["金", "釒"],
      人: ["人", "亻"],
      日: ["日", "曰"],
      月: ["月", "⺼"],
      山: ["山"],
      石: ["石"],
      口: ["口"],
      目: ["目"],
      手: ["手", "扌"],
      心: ["心", "忄"],
      女: ["女"],
      子: ["子"],
      一: ["一"],
      大: ["大"],
      小: ["小"],
      上: ["上"],
      下: ["下"],
      刀: ["刀", "刂"],
      車: ["車"],
      門: ["門"],
      糸: ["糸", "纟"],
      米: ["米"],
      田: ["田"],
      竹: ["竹", "⺮"],
    };

    const radicals = elementRadicals[element] || [element];
    return radicals.some((radical) => kanjiText.includes(radical));
  }

  discoverKanji(kanji) {
    if (this.discoveredKanji.has(kanji.kanji)) return;

    this.discoveredKanji.add(kanji.kanji);

    // Update progress
    this.updateStats();

    // Add to appropriate elemental section if it's related
    this.addToElementalSections(kanji);
  }

  addToElementalSections(kanji) {
    // Determine which category this kanji belongs to based on its components
    const kanjiText = kanji.kanji;
    const elementMap = {
      nature: ["水", "氵", "火", "灬", "土", "士", "木", "艹", "山", "石"],
      human: ["人", "口", "目", "手", "心", "女", "子", "大", "小"],
      time: ["日", "月", "一", "上", "下"],
      objects: ["金", "釒", "刀", "車", "門", "糸"],
      food: ["米", "田", "竹"],
    };

    let addedToCategory = false;

    Object.entries(elementMap).forEach(([category, radicals]) => {
      if (radicals.some((radical) => kanjiText.includes(radical))) {
        const container = document.getElementById(`${category}-elements`);
        const elementDiv = this.createCollectionKanjiElement(
          kanjiText,
          kanji.meaning,
          true
        );
        container.appendChild(elementDiv);
        addedToCategory = true;
      }
    });

    // If it doesn't fit into any category, add to "Other Discoveries"
    if (!addedToCategory) {
      const otherContainer = document.getElementById("other-elements");
      const elementDiv = this.createCollectionKanjiElement(
        kanjiText,
        kanji.meaning,
        true
      );
      otherContainer.appendChild(elementDiv);
    }
  }

  updateStats() {
    const stats = document.getElementById("stats");
    const progressFill = document.getElementById("progress-fill");

    const discovered = this.discoveredKanji.size;
    const percentage = (discovered / this.totalDiscoverable) * 100;

    stats.textContent = `${discovered} / ${this.totalDiscoverable} discovered`;
    progressFill.style.width = `${percentage}%`;
  }

  playDiscoveryEffect() {
    // Add visual effect to workspace
    const workspace = document.getElementById("workspace");
    workspace.style.background =
      "radial-gradient(circle, rgba(0,255,127,0.3) 0%, rgba(0,0,0,0.6) 70%)";
    setTimeout(() => {
      workspace.style.background = "rgba(0, 0, 0, 0.6)";
    }, 1000);
  }
}

// Add shake animation CSS
const shakeCSS = `
@keyframes shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-5px); }
  75% { transform: translateX(5px); }
}
`;

const style = document.createElement("style");
style.textContent = shakeCSS;
document.head.appendChild(style);

// Initialize the game when DOM is loaded
document.addEventListener("DOMContentLoaded", () => {
  window.kanjiAlchemy = new KanjiAlchemy();
});
