



//============================================================
document.addEventListener('DOMContentLoaded', function() {

  //=== ลบ
  const deleteButtons = document.querySelectorAll('.btn-delete-image');
  deleteButtons.forEach( button => {
    button.addEventListener('click', function() {
      const filename = this.closest('td').getAttribute('data-filename');
      if(!filename) {
        showToast('ไม่พบชื่อไฟล์รูปภาพ', 'red');
        return;
      }

      Swal.fire({
        title: 'ยืนยันการลบรูปภาพ?',
        text: "คุณต้องการลบรูปภาพนี้หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้!",
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'ใช่, ลบเลย!',
        cancelButtonText: 'ยกเลิก'
      }).then((result) => {
        if (result.isConfirmed) {
          createSpinner();
          const data = { filename: filename };
          sendHttpRequest('post',PATH_DELETE, data)
            .then( response => {
              if(!response.isDelete){
                showToast(response.msg, 'red');
                return;
              }
              showToast(response.msg, 'green');
              const tr = button.closest('tr');
              tr.classList.add('bg-red');
              setTimeout(() => {
                if (tr) {
                  tr.remove();
                }
              }, 2000);
            }
          ).catch(error => {
            console.error('Error deleting image:', error);
            showToast('เกิดข้อผิดพลาดในการลบรูปภาพ', 'red');
          }).finally(() => {
            removeSpinner();
          });
        }

      });
    });
  }); 


  //=== ดูภาพขนาดเต็ม
  const viewButtons = document.querySelectorAll('.btn-view-image');
  viewButtons.forEach( button => {
    button.addEventListener('click', function() {
      const filename = this.closest('td').getAttribute('data-filename');
      if(!filename) {
        showToast('ไม่พบชื่อไฟล์รูปภาพ', 'red');
        return;
      }

      createSpinner();
      const data = { filename: filename };
      sendHttpRequest('post',PATH_VIEW, data)
        .then( response => {
          if(!response.image){
            showToast('ไม่สามารถโหลดรูปภาพได้', 'red');
            return;
          }
          
          // สร้างองค์ประกอบรูปภาพ - เปิดในแท็บใหม่
          const imgWindow = window.open('', '_blank');
          if (imgWindow) {
            const imgElement = imgWindow.document.createElement('img');
            imgElement.src = 'data:image/jpeg;base64,' + response.image;
            imgElement.style.maxWidth = '100%';
            imgElement.style.height = 'auto';
            imgWindow.document.body.style.margin = '0';
            imgWindow.document.body.appendChild(imgElement);
          } else {
            showToast('ไม่สามารถเปิดหน้าต่างรูปภาพได้', 'red');
          }
        }
      ).catch(error => {
        console.error('Error deleting image:', error);
        showToast('เกิดข้อผิดพลาดในการลบรูปภาพ', 'red');
      }).finally(() => {
        removeSpinner();
      });
    });
  });



});
//============================================================
