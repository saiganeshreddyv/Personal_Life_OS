const sidebar = document.getElementById("sidebar");

sidebar.innerHTML = `

<div class="logo">

    <h2>🧠</h2>
    <h3>Life OS</h3>

</div>

<nav>

    <button class="nav-item active" data-page="dashboard">
        🏠 Dashboard
    </button>

    <button class="nav-item" data-page="reminders">
        ⏰ Reminders
    </button>

    <button class="nav-item" data-page="history">
        📜 History
    </button>

    <button class="nav-item" data-page="analytics">
        📊 Analytics
    </button>

    <button class="nav-item" data-page="settings">
        ⚙ Settings
    </button>

    <button class="nav-item" data-page="about">
        ℹ About
    </button>

</nav>

`;