

const snapshotBtn = document.getElementById('snapshotBtn')
if(snapshotBtn){
  snapshotBtn.addEventListener('click', () => {
    createSpinner();
    sendHttpRequest('GET', PATH_SNAPSHOT)
      .then( response => {     
        // console.log(response);
        
        const ctn = document.getElementById('snapshotCtn');
        if(!ctn) return;
        ctn.innerHTML = ''; // ล้างเนื้อหาเก่า
    
        console.log('Received image data, length:', response.image.length);
        // image: '/9j//gAQTGF2YzYxLjMzLjEwMgD/2wBDAAgEB

        const imgElement = document.createElement('img');
        if (response.image) {
          imgElement.src = 'data:image/jpeg;base64,' + response.image;
        } else {
          console.error('Invalid image data received:', response.image);
          showToast('Invalid image data received', 'red');
          return;
        }
        // imgElement.alt = 'Snapshot taken at ' + response.timestamp;
        console.log(imgElement);
        imgElement.style.maxWidth = '100%';
        imgElement.style.display = 'block';        
        ctn.appendChild(imgElement);
      }).catch(error => {
        console.error('Error capturing snapshot:', error);
        showToast(error.message, 'yellow');
      }).finally(() => {
        removeSpinner();
      });
  })
}
