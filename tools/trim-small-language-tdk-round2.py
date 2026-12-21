# -*- coding: utf-8 -*-
import os,re
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# page suffix -> (title or None, description)
D={
'ccd-inline-inspection-guide.ms-MY.html':(None,'Panduan pemeriksaan CCD inline: komponen, aliran kerja dan aplikasi pada penyambung, jalur pengecapan serta komponen plastik.'),
'ccd-inline-inspection-guide.ru-RU.html':('Инлайн CCD-контроль для коннекторов и пластика | MAIBIDA','Как работает инлайн CCD-контроль: состав системы и применение для коннекторов, штампованных полос и пластиковых деталей.'),
'flexible-feeding-tray-loading-guide.id-ID.html':(None,'Flexible feeding dengan visi dan robot Delta untuk produksi multi-jenis volume rendah: mengambil, menyortir dan menata komponen kecil.'),
'flexible-feeding-tray-loading-guide.ms-MY.html':('Suapan Fleksibel & Robot Delta untuk Bahagian Kecil | MAIBIDA','Suapan fleksibel dengan visi dan robot Delta untuk produksi pelbagai jenis volum rendah: mengambil, mengisih dan menyusun bahagian kecil.'),
'flexible-feeding-tray-loading-guide.ru-RU.html':(None,'Гибкая подача с машинным зрением и роботом Delta для малых партий: захват, сортировка и укладка мелких деталей.'),
'flexible-feeding-tray-loading-guide.vi-VN.html':(None,'Cấp liệu linh hoạt với thị giác và robot Delta cho sản xuất nhiều chủng loại: gắp, phân loại và xếp khay chi tiết nhỏ.'),
'mold-monitor-principle.id-ID.html':(None,'Prinsip mold protection monitor: kamera membandingkan gambar mold dan memberi sinyal I/O untuk mencegah penutupan saat ada sisa atau insert hilang.'),
'mold-monitor-principle.ms-MY.html':('Cara Kerja Mold Protection Monitor | MAIBIDA','Prinsip mold protection monitor: kamera membandingkan imej acuan dan menghantar isyarat I/O untuk mengelak penutupan apabila ada sisa atau sisipan hilang.'),
'mold-monitor-principle.ru-RU.html':('Принцип работы Mold Protection Monitor | MAIBIDA','Mold protection monitor сравнивает изображение формы с эталоном и через I/O блокирует смыкание при остатках изделия или отсутствии вставки.'),
'mold-monitor-principle.vi-VN.html':(None,'Mold protection monitor dùng camera so sánh ảnh khuôn và gửi tín hiệu I/O chặn đóng khuôn khi có sản phẩm sót hoặc thiếu insert.'),
'mold-monitor-selection-guide.id-ID.html':(None,'Cara memilih mold protection monitor: kamera, pencahayaan, waktu inspeksi, ROI dan sensitivitas sesuai mold dan siklus produksi.'),
'mold-monitor-selection-guide.ms-MY.html':(None,'Cara memilih mold protection monitor: kamera, pencahayaan, masa pemeriksaan, ROI dan kepekaan sesuai acuan dan kitaran pengeluaran.'),
'mold-monitor-selection-guide.ru-RU.html':('Как выбрать Mold Protection Monitor | MAIBIDA','Критерии выбора mold protection monitor: камеры, освещение, такт контроля, ROI и чувствительность с учётом конструкции формы и материала.'),
'mold-monitor-selection-guide.vi-VN.html':('Chọn Mold Protection Monitor: Camera, Ánh Sáng | MAIBIDA','Tiêu chí chọn mold protection monitor: camera, ánh sáng, nhịp kiểm tra, ROI và độ nhạy phù hợp với khuôn và chu trình sản xuất.'),
'vision-sorting-vs-manual-inspection.id-ID.html':(None,'Perbandingan vision sorting dan inspeksi manual: akurasi, kecepatan, konsistensi, ketertelusuran dan biaya total untuk konektor.'),
'vision-sorting-vs-manual-inspection.ms-MY.html':('Vision Sorting vs Pemeriksaan Manual | MAIBIDA','Perbandingan vision sorting dan pemeriksaan manual: ketepatan, kelajuan, ketekalan, kebolehkesanan dan jumlah kos untuk penyambung.'),
'vision-sorting-vs-manual-inspection.ru-RU.html':('Vision Sorting vs Ручной Контроль | MAIBIDA','Сравнение vision sorting и ручного контроля: точность, скорость, стабильность, прослеживаемость и совокупная стоимость для коннекторов.'),
'vision-sorting-vs-manual-inspection.th-TH.html':(None,'เปรียบเทียบ vision sorting กับตรวจด้วยมือ: ความแม่นยำ ความเร็ว ความสม่ำเสมอ การติดตามผล และต้นทุนรวมสำหรับคอนเน็กเตอร์'),
}
for fn,(title,desc) in D.items():
 f=os.path.join(ROOT,'article',fn);s=open(f,encoding='utf-8').read()
 if title:
  s,n=re.subn(r'<title[^>]*>[\s\S]*?</title>','<title>'+title.replace('&','&amp;')+'</title>',s,count=1,flags=re.I);assert n==1
 m=re.search(r'<meta\b[^>]*\bname="description"[^>]*>',s,re.I);assert m,fn
 tag=m.group(0);tag2=re.sub(r'\bcontent="[^"]*"','content="%s"'%desc.replace('&','&amp;').replace('"','&quot;'),tag,count=1,flags=re.I)
 s=s[:m.start()]+tag2+s[m.end():]
 open(f,'wb').write(s.encode('utf-8'))
print('round2',len(D))
