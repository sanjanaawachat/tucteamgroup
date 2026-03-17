const photoForm = document.getElementById('photoForm');
const photoContainer = document.getElementById('photoContainer');
console.log(photoContainer);
const titleControl = document.getElementById('title');
const photoimgControl = document.getElementById('photoImg');

const userIdControl = document.getElementById('albumId');
const addphotobtn = document.getElementById('addphotobtn');
const updatephotobtn = document.getElementById('updatephotobtn');

const BASE_URL = "https://jsonplaceholder.typicode.com";
const PHOTO_URL = `${BASE_URL}/albums/1/photos`;

function showToast(message, iconType) {

    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
    });

    Toast.fire({
        icon: iconType,
        title: message
    });
}
// Create Cards
function createCards(arr) {
    let result = '';

    arr.forEach(photo => {
        result += `
        <div class="col-md-4 mb-4" id="${photo.id}">
            <div class="card h-100">
                     <img src="https://picsum.photos/300?random=${photo.id}" class="card-img-top">

                <div class="card-body">
                    <h6>${photo.title}</h6>
                
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button type="button" onclick="onEdit(this)" 
                    class="btn btn-outline-warning">EDIT</button>

                    <button type="button" onclick="onRemove(this)" 
                    class="btn btn-outline-danger">REMOVE</button>
                </div>
            </div>
        </div>
        `;
    });

    photoContainer.innerHTML = result;
}



// Fetch Photos
function fetchPhotos() {

    let xhr = new XMLHttpRequest();

    xhr.open('GET', PHOTO_URL, true);

    xhr.send();

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status < 300) {

            let photoArr = JSON.parse(xhr.response);

            console.log(photoArr);

            createCards(photoArr);

        } else {

            console.log('Error fetching photos');

        }
    }
}

fetchPhotos();


// Add Photo
function onSubmitphoto(eve) {

    eve.preventDefault();

    let photoobj = {
        title: titleControl.value,
        albumId: userIdControl.value,
        url: photoimgControl.value,
        thumbnailUrl: photoimgControl.value

    }
    let xhr = new XMLHttpRequest();

    xhr.open('POST', `${BASE_URL}/photos`, true);


    xhr.send(JSON.stringify(photoobj));

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status <= 299) {

            let res = JSON.parse(xhr.response);
            console.log(res);

            showToast('Post Added Successfully - QA', 'success');
            photoForm.reset();

            let col = document.createElement('div');

            col.className = 'col-md-4 mb-4';

            col.id = res.id;

            col.innerHTML = `
            <div class="card h-100">
                <img src="${photoobj.thumbnailUrl}" class="card-img-top">

                <div class="card-body">
                    <h6>${photoobj.title}</h6>
                </div>

                <div class="card-footer d-flex justify-content-between">
                    <button onclick="onEdit(this)" 
                    class="btn btn-outline-warning">EDIT</button>

                    <button onclick="onRemove(this)" 
                    class="btn btn-outline-danger">REMOVE</button>
                </div>
            </div>
            `;

            photoContainer.prepend(col);
        }
    }
}


// Edit Photo
function onEdit(ele) {

    let EditId = ele.closest('.col-md-4').id;
    console.log(EditId);

    localStorage.setItem('EditId', EditId);
    let Edit_URL = `${BASE_URL}/photos/${EditId}`;

    let xhr = new XMLHttpRequest()
    xhr.open('GET', Edit_URL, true)
    xhr.send();
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status < 300) {
            let photoobj = JSON.parse(xhr.response);
            console.log(photoobj)
            //patch in form fro ui
            titleControl.value = photoobj.title;
            userIdControl.value = photoobj.albumId;
            photoimgControl.value = `https://picsum.photos/300?random=${photoobj.id}`;

            console.log(photoobj);

            // show image
            addphotobtn.classList.add('d-none');
            updatephotobtn.classList.remove('d-none');
            console.log('QA change');

            showToast('Post EDITED Successfully!!!!', 'warning');
        }
    }

}


function onphotoupdate() {

    let updatedId = localStorage.getItem('EditId');

    let updatephotoobj = {
        title: titleControl.value,
        albumId: userIdControl.value,
        url: photoimgControl.value,
        thumbnailUrl: photoimgControl.value,
        id: updatedId
    };

    let UPDATE_URL = `${BASE_URL}/photos/${updatedId}`;

    let xhr = new XMLHttpRequest();

    xhr.open('PATCH', UPDATE_URL, true);


    xhr.send(JSON.stringify(updatephotoobj));

    xhr.onload = function () {

        if (xhr.status >= 200 && xhr.status < 300) {

            let updatedData = JSON.parse(xhr.response);

            console.log("Updated", updatedData);

            // update DOM card
            let card = document.getElementById(updatedId);

            card.querySelector('img').src = updatephotoobj.thumbnailUrl;
            card.querySelector('h6').innerHTML = updatephotoobj.title;

            photoForm.reset();

            addphotobtn.classList.remove('d-none');
            updatephotobtn.classList.add('d-none');

            showToast(`Post Updated Successfully!!!!`, 'success');

        } else {

            showToast('Update failed', 'error');
        }
    };
}
// Remove Photo
function onRemove(ele) {
    Swal.fire({
        title: "Are you sure?",
        text: "You won't be able to revert this!",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        cancelButtonColor: "#d33",
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        if (result.isConfirmed) {

            let removeId = ele.closest('.col-md-4');

            removeId.remove();
            showToast(`Post Deleted Successfully!!!!`, 'error');
        }
    });



}


// Events
photoForm.addEventListener('submit', onSubmitphoto);

updatephotobtn.addEventListener('click', onphotoupdate);