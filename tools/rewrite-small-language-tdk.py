# -*- coding: utf-8 -*-
"""Rewrite only title/meta description for 25 article pages; see seo/audit-20261221."""
import csv, json, os, re, subprocess

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# Each entry: title without brand, description.
D = {
'ccd-inline-inspection-guide': {
'id-ID': ('Inspeksi Inline CCD untuk Konektor & Komponen Plastik',
          'Panduan inspeksi inline CCD: komponen sistem, alur kerja, dan penerapan pada konektor, strip stamping, insert molding, serta komponen plastik.'),
'ms-MY': ('Pemeriksaan Inline CCD untuk Penyambung & Komponen Plastik',
          'Panduan pemeriksaan inline CCD: komponen sistem, aliran kerja dan penggunaan pada penyambung, jalur pengecapan, pengacuan sisipan serta komponen plastik.'),
'ru-RU': ('Инлайн-контроль CCD для коннекторов и пластиковых деталей',
          'Устройство и порядок работы инлайн-контроля CCD для коннекторов, штампованных полос, литья со вставкой и пластиковых деталей; критерии выбора системы.'),
'th-TH': ('ตรวจสอบ CCD อินไลน์สำหรับคอนเน็กเตอร์และชิ้นพลาสติก',
          'แนะนำการตรวจ CCD อินไลน์ องค์ประกอบระบบ ขั้นตอนการทำงาน และการใช้กับคอนเน็กเตอร์ สตริปปั๊ม งานฉีดอินเสิร์ต และชิ้นพลาสติก'),
'vi-VN': ('Kiểm tra Inline CCD cho Connector và Chi Tiết Nhựa',
          'Hướng dẫn kiểm tra inline CCD: thành phần hệ thống, quy trình và ứng dụng cho connector, dải dập, ép insert và chi tiết nhựa; lưu ý khi lựa chọn.'),
},
'flexible-feeding-tray-loading-guide': {
'id-ID': ('Flexible Feeding & Tray Loading untuk Komponen Kecil',
          'Cara flexible feeding dan robot Delta mengatasi keterbatasan mangkuk getar pada produksi multi-jenis volume rendah, termasuk sortir dan penataan baki.'),
'ms-MY': ('Suapan Fleksibel & Muatan Dulang untuk Bahagian Kecil',
          'Cara suapan fleksibel dan robot Delta mengatasi had mangkuk getaran dalam pengeluaran pelbagai jenis volum rendah, termasuk pengisihan dan susunan dulang.'),
'ru-RU': ('Гибкая подача и укладка мелких деталей в лотки',
          'Как гибкая подача с машинным зрением и роботом Delta заменяет виброподачу при малых партиях и широкой номенклатуре: захват, сортировка и укладка.'),
'th-TH': ('ป้อนชิ้นเล็กแบบยืดหยุ่นและจัดเรียงในถาด',
          'วิธีป้อนแบบยืดหยุ่นพร้อมวิชันและหุ่นยนต์เดลต้าช่วยแก้ข้อจำกัดของถาดสั่นในงานหลายรุ่นปริมาณน้อย รวมถึงคัดแยกและจัดถาด'),
'vi-VN': ('Cấp Liệu Linh Hoạt & Xếp Khay Cho Chi Tiết Nhỏ',
          'Cách cấp liệu linh hoạt với định vị thị giác và robot Delta khắc phục giới hạn của bát rung trong sản xuất nhiều chủng loại, gồm phân loại và xếp khay.'),
},
'mold-monitor-principle': {
'id-ID': ('Cara Kerja Mold Protection Monitor pada Mesin Injeksi',
          'Prinsip mold protection monitor: kamera industri membandingkan gambar mold dengan referensi dan memberi sinyal I/O untuk mencegah penutupan saat ada sisa atau insert hilang.'),
'ms-MY': ('Cara Kerja Mold Protection Monitor pada Mesin Suntikan',
          'Prinsip mold protection monitor: kamera industri membandingkan imej acuan dengan rujukan dan menghantar isyarat I/O untuk mengelak penutupan apabila ada sisa atau sisipan hilang.'),
'ru-RU': ('Принцип работы Mold Protection Monitor на термопластавтомате',
          'Как mold protection monitor сравнивает изображение пресс-формы с эталоном и через I/O блокирует смыкание при остатках изделия, отсутствии вставки или ошибке толкателей.'),
'th-TH': ('หลักการทำงาน Mold Protection Monitor ในเครื่องฉีด',
          'Mold protection monitor ใช้กล้องเปรียบเทียบภาพแม่พิมพ์กับภาพอ้างอิง และส่งสัญญาณ I/O ห้ามปิดแม่พิมพ์เมื่อพบชิ้นงานค้างหรือชิ้นส่วนแทรกขาดหาย'),
'vi-VN': ('Nguyên Lý Hoạt Động Của Mold Protection Monitor',
          'Mold protection monitor dùng camera so sánh ảnh khuôn với mẫu và gửi tín hiệu I/O chặn đóng khuôn khi có sản phẩm sót, thiếu insert hoặc lỗi chốt đẩy.'),
},
'mold-monitor-selection-guide': {
'id-ID': ('Panduan Memilih Mold Protection Monitor',
          'Cara memilih mold protection monitor berdasarkan resolusi kamera, pencahayaan, waktu inspeksi, jumlah channel serta ROI dan sensitivitas untuk mold dan siklus produksi.'),
'ms-MY': ('Panduan Memilih Mold Protection Monitor',
          'Cara memilih mold protection monitor mengikut resolusi kamera, pencahayaan, masa pemeriksaan, bilangan saluran serta ROI dan kepekaan untuk acuan dan kitaran pengeluaran.'),
'ru-RU': ('Как выбрать Mold Protection Monitor: камера, свет, такт',
          'Критерии выбора mold protection monitor: разрешение и число камер, освещение, такт контроля, ROI и чувствительность с учётом конструкции пресс-формы и материала.'),
'th-TH': ('วิธีเลือก Mold Protection Monitor: กล้อง แสง และจังหวะ',
          'เลือก mold protection monitor จากความละเอียดและจำนวนกล้อง แสง เวลาตรวจสอบ ROI และความไว ให้เหมาะกับแม่พิมพ์ วัสดุ และรอบการผลิต'),
'vi-VN': ('Cách Chọn Mold Protection Monitor: Camera, Ánh Sáng, Nhịp',
          'Tiêu chí chọn mold protection monitor: độ phân giải và số kênh camera, ánh sáng, nhịp kiểm tra, ROI và độ nhạy phù hợp với khuôn, vật liệu và chu trình.'),
},
'vision-sorting-vs-manual-inspection': {
'id-ID': ('Vision Sorting vs Inspeksi Manual untuk Konektor',
          'Perbandingan vision sorting dan inspeksi manual berdasarkan akurasi, konsistensi, kecepatan, ketertelusuran dan biaya total untuk konektor serta komponen presisi.'),
'ms-MY': ('Vision Sorting vs Pemeriksaan Manual untuk Penyambung',
          'Perbandingan vision sorting dan pemeriksaan manual dari segi ketepatan, ketekalan, kelajuan, kebolehkesanan dan jumlah kos untuk penyambung serta komponen ketepatan.'),
'ru-RU': ('Vision Sorting vs ручной контроль: сравнение для коннекторов',
          'Сравнение vision sorting и ручного контроля по точности, стабильности, скорости, прослеживаемости и совокупной стоимости для коннекторов и точных деталей.'),
'th-TH': ('Vision Sorting vs ตรวจด้วยมือสำหรับคอนเน็กเตอร์',
          'เปรียบเทียบ vision sorting กับการตรวจด้วยมือด้านความแม่นยำ ความสม่ำเสมอ ความเร็ว การตรวจสอบย้อนหลัง และต้นทุนรวมสำหรับคอนเน็กเตอร์และชิ้นส่วนความแม่นยำ'),
'vi-VN': ('Vision Sorting vs Kiểm Tra Thủ Công Cho Connector',
          'So sánh vision sorting và kiểm tra thủ công về độ chính xác, nhất quán, tốc độ, truy vết và tổng chi phí cho connector cùng chi tiết chính xác.'),
},
}

def set_meta(s, name, content):
    # Preserve attribute order and all other attributes.
    pat = re.compile(r'<meta\b[^>]*\bname="%s"[^>]*>' % re.escape(name), re.I)
    m = pat.search(s)
    if not m: raise RuntimeError('missing meta '+name)
    tag = m.group(0)
    if re.search(r'\bcontent="[^"]*"', tag, re.I):
        tag2 = re.sub(r'\bcontent="[^"]*"', 'content="%s"' % content.replace('&','&amp;').replace('"','&quot;'), tag, count=1, flags=re.I)
    else:
        tag2 = tag[:-1] + ' content="%s">' % content.replace('&','&amp;').replace('"','&quot;')
    return s[:m.start()] + tag2 + s[m.end():]

changed=[]
for slug, langs in D.items():
    for lang,(title,desc) in langs.items():
        rel=f'article/{slug}.{lang}.html'
        f=os.path.join(ROOT,rel)
        raw=open(f,'rb').read(); s=raw.decode('utf-8')
        full_title=title+' | MAIBIDA'
        s,n=re.subn(r'<title[^>]*>[\s\S]*?</title>', '<title>'+full_title.replace('&','&amp;')+'</title>', s, count=1, flags=re.I)
        assert n==1, rel
        s=set_meta(s,'description',desc)
        open(f,'wb').write(s.encode('utf-8'))
        changed.append(rel)
print('changed',len(changed))
