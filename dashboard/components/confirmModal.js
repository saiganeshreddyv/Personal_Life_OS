const confirmHTML = `

<div id="confirmOverlay" class="modal-overlay" style="display:none;">

    <div class="confirm-modal">

        <div class="confirm-icon">

            🗑️

        </div>

        <h2 id="confirmTitle">

            Delete Reminder

        </h2>

        <p id="confirmMessage">

            Are you sure?

        </p>

        <div class="confirm-buttons">

            <button
                id="confirmCancel"
                class="btn secondary-btn">

                Cancel

            </button>

            <button
                id="confirmOk"
                class="btn delete-btn">

                Delete

            </button>

        </div>

    </div>

</div>

`;

document.body.insertAdjacentHTML(

    "beforeend",

    confirmHTML

);

const overlay =
    document.getElementById("confirmOverlay");

const title =
    document.getElementById("confirmTitle");

const message =
    document.getElementById("confirmMessage");

const okBtn =
    document.getElementById("confirmOk");

const cancelBtn =
    document.getElementById("confirmCancel");

let confirmCallback = null;

window.showConfirmDialog = (

    dialogTitle,

    dialogMessage,

    callback

)=>{

    title.innerText =
        dialogTitle;

    message.innerText =
        dialogMessage;

    confirmCallback =
        callback;

    overlay.style.display =
        "flex";

};

cancelBtn.onclick = (e)=>{

    e.preventDefault();

    e.stopPropagation();

    confirmCallback = null;

    overlay.style.display = "none";

};

okBtn.onclick = async (e)=>{

    e.preventDefault();

    e.stopPropagation();

    overlay.style.display = "none";

    const callback = confirmCallback;

    confirmCallback = null;

    if(callback){

        await callback();

    }

};