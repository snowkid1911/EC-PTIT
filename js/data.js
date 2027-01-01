
// ===== data.js =====
const SEED_SUBJECTS=[
{id:'info',name:'Lý thuyết thông tin',code:'ELE1319',icon:'H',group:'Điện tử',desc:'Entropy, mã hóa nguồn, mã Huffman và mã khối tuyến tính.'},
{id:'control',name:'Cơ sở điều khiển tự động',code:'ELE1304',icon:'Σ',group:'Điện tử',desc:'Hàm truyền, ổn định, Routh–Hurwitz và bộ điều khiển PID.'},
{id:'digital',name:'Điện tử số',code:'DTS',icon:'01',group:'Điện tử',desc:'Đại số Boolean, mạch tổ hợp, flip-flop và FSM.'},
{id:'program',name:'Nhập môn lập trình',code:'NMLT',icon:'</>',group:'CNTT',desc:'Biến, vòng lặp, hàm, mảng và tư duy thuật toán.'},
{id:'math',name:'Toán rời rạc',code:'TRR',icon:'∈',group:'Đại cương',desc:'Logic, tập hợp, tổ hợp và lý thuyết đồ thị.'},
{id:'network',name:'Mạng máy tính',code:'MMT',icon:'⇄',group:'CNTT',desc:'Mô hình OSI, TCP/IP, địa chỉ IP và giao thức mạng.'}];
const rows=[
['info','Entropy của nguồn nhị phân có hai ký hiệu đồng xác suất bằng bao nhiêu?',['0 bit','0,5 bit','1 bit','2 bit'],2,'H(X) = −Σ p(x)log₂p(x). Với hai xác suất 1/2, entropy bằng 1 bit.','Entropy'],
['info','Mục tiêu chính của mã Huffman là gì?',['Tăng khoảng cách Hamming','Giảm độ dài mã trung bình','Mã hóa bí mật','Tăng số ký hiệu nguồn'],1,'Huffman xây dựng mã tiền tố có độ dài trung bình tối ưu trong lớp mã tiền tố nhị phân cho nguồn đã biết xác suất.','Mã nguồn'],
['info','Với mã khối tuyến tính nhị phân (7,4), số bit kiểm tra là bao nhiêu?',['3','4','7','11'],0,'n − k = 7 − 4 = 3 bit kiểm tra.','Mã kênh'],
['info','Với vector hàng r nhận được, syndrome được tính bằng biểu thức nào?',['rG','rHᵀ','GH','r + G'],1,'Syndrome s = rHᵀ trên GF(2), với H là ma trận kiểm tra chẵn lẻ.','Mã kênh'],
['info','Mã có khoảng cách Hamming tối thiểu dmin = 3 sửa được tối đa bao nhiêu lỗi bit?',['0','1','2','3'],1,'Khả năng sửa lỗi đảm bảo t = floor((dmin − 1)/2) = 1.','Mã kênh'],
['info','Trên kênh BSC, dung lượng đạt cực đại khi xác suất lật bit p bằng bao nhiêu?',['0,5','0,25','0 hoặc 1','Chỉ 0,5'],2,'C = 1 − H₂(p), đạt 1 bit tại p = 0 hoặc p = 1 (lật tất định).','Kênh truyền'],
['control','Hệ liên tục tuyến tính bất biến ổn định tiệm cận khi mọi cực nằm ở đâu?',['Nửa mặt phẳng phải','Trục ảo','Nửa mặt phẳng trái','Ngoài đường tròn đơn vị'],2,'Mọi cực của động học trạng thái phải có phần thực âm đối với ổn định tiệm cận nội tại.','Ổn định'],
['control','Hàm truyền khâu quán tính bậc nhất có dạng nào?',['K/s','Ks','K/(Ts+1)','K/(s²+1)'],2,'Khâu quán tính bậc nhất G(s)=K/(Ts+1), T>0.','Khâu động học'],
['control','Thành phần I trong PID chủ yếu có tác dụng gì?',['Loại bỏ sai lệch xác lập trong điều kiện phù hợp','Chỉ tăng nhiễu','Đo vận tốc','Luôn làm hệ ổn định'],0,'Tích phân tích lũy sai lệch, có thể loại bỏ sai lệch xác lập nếu vòng kín ổn định.','PID'],
['control','Hệ rời rạc ổn định tiệm cận khi mọi giá trị riêng thỏa mãn?',['|λ| > 1','|λ| < 1','Re(λ) > 0','λ = 1'],1,'Các giá trị riêng phải nằm trong đường tròn đơn vị.','Hệ rời rạc'],
['digital','Cổng XOR cho đầu ra 1 khi nào?',['Hai đầu vào bằng nhau','Hai đầu vào khác nhau','Cả hai bằng 0','Luôn bằng 1'],1,'XOR là phép cộng modulo 2.','Logic'],
['digital','Flip-flop D chốt dữ liệu nào tại cạnh clock tác động?',['D','D̅','Q̅ luôn luôn','Clock'],0,'Ở cạnh clock tác động, Q tiếp theo bằng D (khi không có reset/set tác động).','Mạch tuần tự'],
['digital','Để biểu diễn 16 trạng thái, cần tối thiểu bao nhiêu bit nhị phân?',['2','3','4','5'],2,'2⁴ = 16.','FSM'],
['program','Độ phức tạp thời gian tìm kiếm nhị phân trên mảng đã sắp xếp là gì?',['O(n)','O(log n)','O(n²)','O(2ⁿ)'],1,'Mỗi bước loại bỏ khoảng một nửa phạm vi tìm kiếm.','Thuật toán'],
['program','Chỉ số phần tử đầu tiên của mảng trong C là gì?',['1','−1','0','Tùy trình biên dịch'],2,'Mảng C đánh chỉ số từ 0.','Mảng'],
['program','Vòng lặp for thường gồm những thành phần nào?',['Khởi tạo, điều kiện, cập nhật','Chỉ điều kiện','Chỉ hàm','Chỉ biến'],0,'Ba biểu thức điều khiển thông dụng là khởi tạo, điều kiện và cập nhật.','Vòng lặp'],
['math','Tập hợp có n phần tử có bao nhiêu tập con?',['n','n²','2ⁿ','n!'],2,'Mỗi phần tử có hai lựa chọn: thuộc hoặc không thuộc tập con.','Tổ hợp'],
['math','Tổng bậc các đỉnh của đồ thị vô hướng bằng bao nhiêu?',['|E|','2|E|','|V|','2|V|'],1,'Mỗi cạnh đóng góp hai đơn vị vào tổng bậc.','Đồ thị'],
['network','TCP cung cấp đặc tính nào?',['Truyền tin có kết nối, tin cậy','Không kết nối và không đảm bảo','Chỉ phân giải tên miền','Chỉ cấp địa chỉ IP'],0,'TCP cung cấp luồng byte tin cậy, có thứ tự.','TCP/IP'],
['network','DNS có chức năng chính nào?',['Mã hóa dữ liệu','Phân giải tên miền','Cấp nguồn thiết bị','Điều khiển màn hình'],1,'DNS phân giải tên miền và các bản ghi tài nguyên.','Giao thức']];
const SEED_QUESTIONS=rows.map((r,i)=>({id:'q'+(i+1),subject:r[0],type:'mcq',text:r[1],options:r[2],answer:r[3],explanation:r[4],topic:r[5]}));
SEED_QUESTIONS.push(...[
['e1','info','Cho nguồn X có xác suất {1/2, 1/4, 1/4}. Tính entropy.','H(X) = −(1/2 log₂(1/2) + 2 × 1/4 log₂(1/4)) = 1,5 bit/ký hiệu.','Entropy'],
['e2','info','Cho mã khối tuyến tính (7,4). Giải thích cách tính syndrome và ý nghĩa khi syndrome bằng 0.','S = rHᵀ trên GF(2). Nếu S = 0 thì r là từ mã hợp lệ, nhưng không đảm bảo tuyệt đối không có lỗi vì lỗi có thể biến một từ mã thành từ mã khác.','Mã kênh'],
['e3','control','Xét G(s) = 2/(3s+1). Xác định đáp ứng với tín hiệu bước đơn vị và giá trị xác lập.','Y(s)=2/[s(3s+1)]. y(t)=2(1−e^(−t/3)), t≥0. Giá trị xác lập bằng 2, hằng số thời gian T=3 s.','Khâu động học'],
['e4','digital','Trình bày sự khác biệt giữa mạch tổ hợp và mạch tuần tự.','Mạch tổ hợp phụ thuộc đầu vào hiện tại. Mạch tuần tự phụ thuộc cả đầu vào và trạng thái lưu trữ trước đó.','Logic'],
['e5','network','So sánh TCP và UDP.','TCP có kết nối, tin cậy và bảo đảm thứ tự byte. UDP không thiết lập kết nối, không tự bảo đảm truyền tin hoặc thứ tự; phù hợp ứng dụng cần độ trễ thấp hoặc tự xử lý độ tin cậy.','TCP/IP'],
['e6','math','Tính số cách chọn 2 phần tử từ tập 5 phần tử.','C(5,2)=5!/(2!3!)=10.','Tổ hợp']].map(r=>({id:r[0],subject:r[1],type:'essay',text:r[2],explanation:r[3],topic:r[4]})));
const CODE_TASKS=[{id:'c1',title:'Tổng hai số',level:'Dễ',desc:'Viết hàm solve(a, b) trả về tổng của hai số nguyên a và b.',starter:'function solve(a, b) {\n  // Viết code tại đây\n  return 0;\n}',solution:'function solve(a, b) {\n  return a + b;\n}',tests:[{args:[2,3],expected:5},{args:[-4,9],expected:5},{args:[0,0],expected:0},{args:[100,-5],expected:95}]},{id:'c2',title:'Đếm số chẵn',level:'Dễ',desc:'Viết hàm solve(arr) trả về số phần tử chẵn trong mảng số nguyên.',starter:'function solve(arr) {\n  return 0;\n}',solution:'function solve(arr) {\n  return arr.filter(n => n % 2 === 0).length;\n}',tests:[{args:[[1,2,3,4]],expected:2},{args:[[]],expected:0},{args:[[-2,0,5]],expected:2},{args:[[1,3,5]],expected:0}]},{id:'c3',title:'Kiểm tra số nguyên tố',level:'Trung bình',desc:'Viết hàm solve(n) trả về true nếu n là số nguyên tố, ngược lại false.',starter:'function solve(n) {\n  return false;\n}',solution:'function solve(n) {\n  if (n < 2) return false;\n  for (let i=2;i*i<=n;i++) if(n%i===0) return false;\n  return true;\n}',tests:[{args:[2],expected:true},{args:[1],expected:false},{args:[97],expected:true},{args:[49],expected:false},{args:[0],expected:false}]}];

const D24_SUBJECTS=[{"id": "d24-1", "name": "Giải tích 1", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-2", "name": "Đại số", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-3", "name": "Tin học cơ sở 1", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-4", "name": "Triết học Mác - Lênin", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-5", "name": "Xác suất thống kê", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-6", "name": "Nhập môn kỹ thuật điện tử", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-7", "name": "Giải tích 2", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-8", "name": "Vật lý 1 và thí nghiệm", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-9", "name": "Kinh tế chính trị Mác - Lênin", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-10", "name": "Tin học cơ sở 2", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-11", "name": "Toán kỹ thuật", "code": "BAS1221", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-12", "name": "Cơ sở đo lường điện tử", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-13", "name": "Cấu kiện điện tử", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-14", "name": "Vật lý 2 và thí nghiệm", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-15", "name": "Chủ nghĩa xã hội Khoa học", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-16", "name": "Xử lý tín hiệu số", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-17", "name": "Lý thuyết mạch", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-19", "name": "Điện tử tương tự", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-20", "name": "Tư tưởng Hồ Chí Minh", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-21", "name": "Pháp luật đại cương", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-22", "name": "Lịch sử Đảng Cộng sản Việt Nam", "code": "BAS1153", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-24", "name": "Cấu trúc dữ liệu và giải thuật", "code": "INT13185", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-26", "name": "Lý thuyết trường điện từ và siêu cao tần", "code": "ELE1320", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-27", "name": "Kiến trúc máy tính", "code": "INT13145", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-28", "name": "Đồ án thiết kế mạch điện tử", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-29", "name": "Truyền thông số", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-30", "name": "Điện tử công suất", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-31", "name": "Kỹ thuật vi xử lý", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-33", "name": "Thiết kế logic số", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-34", "name": "Thực hành cơ sở", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-35", "name": "CAD/CAM", "code": "ELE1401", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-36", "name": "Cơ sở đóng gói và dải mạch", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-37", "name": "Đồ án thiết kế hệ thống số", "code": "ELE1411", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-38", "name": "Phương pháp luận nghiên cứu khoa học", "code": "SKD1108", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-39", "name": "Thiết kế hệ thống VLSI", "code": "ELE1423", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-40", "name": "Hệ thống nhúng", "code": "ELE1415", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-41", "name": "Thiết kế vi mạch số", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-42", "name": "Chuyên đề công nghệ bán dẫn", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-43", "name": "Thị giác máy tính", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-44", "name": "Hệ điều hành nhúng", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-45", "name": "Mạng cảm biến", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-46", "name": "Thiết kế vi mạch tương tự", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-47", "name": "Thực tập chuyên sâu", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-48", "name": "Thiết bị ngoại vi và kỹ thuật ghép nối", "code": "ELE1427", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-49", "name": "Nhập môn trí tuệ nhân tạo", "code": "INT1341", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-50", "name": "Đồ án thiết kế hệ thống nhúng", "code": "", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}, {"id": "d24-51", "name": "Tiếng Anh (Course 3 Plus)", "code": "BAS1160", "icon": "▤", "group": "Điện tử", "desc": "Đang cập nhật ngân hàng câu hỏi."}];
SEED_SUBJECTS.push(...D24_SUBJECTS);

const EXTRA_PLANS={"semiconductor": [[["Vật lý 1 và thí nghiệm", 3], ["Giải tích 1", 3], ["Đại số", 3], ["Nhập môn điện tử và vi mạch bán dẫn", 3]], [["Cơ sở lập trình", 2], ["Pháp luật và sở hữu trí tuệ", 3], ["Giải tích 2", 3], ["Vật lý bán dẫn", 2], ["Xác suất thống kê", 3], ["Cấu trúc dữ liệu và giải thuật", 4], ["Tiếng Anh (Course 1)", 3]], [["Triết học Mác - Lênin", 4], ["Tiếng Anh (Course 2)", 3], ["Toán kỹ thuật", 3], ["Linh kiện và mạch điện tử", 3], ["Lý thuyết mạch", 2], ["Cơ học lượng tử", 2]], [["Kinh tế chính trị Mác - Lênin", 4], ["Tiếng Anh (Course 3)", 2], ["Ngoại ngữ 2", 3], ["Điện tử số", 3], ["Xử lý tín hiệu số", 3], ["Vật liệu và công nghệ bán dẫn", 2]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 3], ["Công nghệ màng mỏng và khoa học nano", 3], ["Học phần tự chọn 1", 3], ["Học phần tự chọn 2", 3], ["Thiết kế logic số", 3], ["Kiến trúc máy tính và Hệ thống trên Chip", 2]], [["Tư tưởng Hồ Chí Minh", 3], ["Thiết kế hệ thống VLSI", 3], ["CAD/CAM", 3], ["Thiết kế vi mạch tương tự", 3], ["Thiết kế vi mạch số", 2], ["Đồ án vật liệu bán dẫn", 3], ["Học phần tự chọn 3", 2]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Phương pháp luận nghiên cứu khoa học", 4], ["Tiếng Anh chuyên ngành tự chọn", 3], ["Hệ thống nhúng và công nghệ IoT", 3], ["Quy trình sản xuất bán dẫn", 3], ["Thực hành điện tử và bán dẫn", 3], ["Học phần tự chọn 4", 2]], [["Kiểm tra và xác minh IC", 3], ["Đồ án thiết kế vi mạch bán dẫn", 2], ["Thực tập chuyên sâu", 3], ["Thiết kế vi mạch tín hiệu trộn", 2], ["Học phần tự chọn 5", 8]]], "Điều khiển và tự động hóa": [[["Đại số", 8], ["Giải tích 1", 3], ["Tin học cơ sở 1", 2], ["Vật lý 1 và thí nghiệm", 4]], [["Tiếng Anh (Course 1)", 4], ["Tin học cơ sở 2", 2], ["Xác suất thống kê", 2], ["Giải tích 2", 3], ["Vật lý 2 và thí nghiệm", 4], ["Mạch điện", 3], ["Nhập môn điều khiển và TĐH", 3]], [["Triết học Mác - Lênin", 3], ["Tiếng Anh (Course 2)", 4], ["Toán kỹ thuật", 3], ["Kỹ thuật điện tử", 3], ["Ngôn ngữ lập trình C++", 3], ["Phần mềm mô phỏng", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 3)", 2], ["Xử lý tín hiệu số", 2, "ELE1330"], ["Hình họa và vẽ kĩ thuật", 2], ["Cấu trúc dữ liệu và giải thuật", 3], ["Kỹ thuật đo điện", 2], ["Cơ sở điều khiển tự động", 3]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Xử lý ảnh", 3], ["Điện tử công suất", 3], ["Vi điều khiển", 3], ["Thực hành cơ sở", 4, "ELE1347"], ["Hệ thống thủy lực - khí nén", 2]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Pháp luật đại cương", 2], ["Truyền động điện", 3], ["Rô bốt công nghiệp", 2], ["Mạng truyền thông công nghiệp", 2], ["Hệ thống điều khiển phi tuyến", 2], ["Hệ thống điều khiển quá trình", 3], ["An toàn điện", 2]], [["Tư tưởng Hồ Chí Minh", 2], ["Phương pháp luận nghiên cứu khoa học", 2], ["Thiết kế cơ điện", 3], ["Điều khiển mờ và mạng nơ ron", 3], ["Quản lý bảo trì công nghiệp", 2], ["Mô hình hóa và mô phỏng", 2], ["Kỹ thuật logic khả trình PLC", 3]], [["Hệ thống giám sát ĐK và TTDL", 3], ["Hệ thống điều khiển phân tán", 3], ["Học phần tự chọn 1", 2], ["Học phần tự chọn 2", 2], ["Chuyên đề tự động hóa", 2], ["Đồ án tự động hóa", 2], ["Thực tập chuyên sâu", 3]]], "Robot và Trí tuệ nhân tạo": [[["Đại số", 8], ["Giải tích 1", 3], ["Tin học cơ sở 1", 2], ["Vật lý 1 và thí nghiệm", 4]], [["Tiếng Anh (Course 1)", 4], ["Tin học cơ sở 2", 2], ["Xác suất thống kê", 2], ["Giải tích 2", 3], ["Vật lý 2 và thí nghiệm", 4], ["Mạch điện", 3], ["Nhập môn điều khiển và TĐH", 2]], [["Triết học Mác - Lênin", 3], ["Tiếng Anh (Course 2)", 4], ["Toán kỹ thuật", 3], ["Kỹ thuật điện tử", 3], ["Ngôn ngữ lập trình C++", 3], ["Phần mềm mô phỏng", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 3)", 2], ["Xử lý tín hiệu số", 2, "ELE1330"], ["Hình họa và vẽ kỹ thuật", 2], ["Cấu trúc dữ liệu và giải thuật", 3], ["Kỹ thuật đo điện", 2], ["Cơ sở điều khiển tự động", 3]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Xử lý ảnh", 3], ["Điện tử công suất", 3], ["Vi điều khiển", 3], ["Thực hành cơ sở", 4, "ELE1347"], ["Hệ thống thủy lực - khí nén", 2]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Pháp luật đại cương", 2], ["Cảm biến và cơ cấu CH rô bốt", 3], ["Rô bốt công nghiệp", 2], ["Mạng truyền thông công nghiệp", 2], ["Hệ thống điều khiển phi tuyến", 2], ["Cơ học ứng dụng", 3], ["Học sâu", 2]], [["Tư tưởng Hồ Chí Minh", 2], ["Phương pháp luận nghiên cứu khoa học", 2], ["Thiết kế Rô bốt", 3], ["Điều khiển mờ và mạng nơ ron", 3], ["Lập trình rô bốt", 3], ["Mô hình hóa và mô phỏng", 2], ["Động học và động lực học", 3]], [["Thị giác máy tính", 2], ["Nhập môn trí tuệ nhân tạo", 3], ["Học phần tự chọn 1", 2], ["Học phần tự chọn 2", 2], ["Giải thuật cho rô bốt thông minh", 2], ["Đồ án thiết kế và xây dựng rô bốt", 2], ["Thực tập chuyên sâu", 3]]]};
const SEMI_OPTIONS={"Học phần tự chọn 1": ["Điện tử công suất", "Kỹ thuật vi xử lý"], "Học phần tự chọn 2": ["Cảm biến và đo lường", "Đo lường bán dẫn"], "Học phần tự chọn 3": ["Học sâu và thiết kế ngược", "Lập trình hướng đối tượng"], "Học phần tự chọn 4": ["Công nghệ đóng gói vi mạch", "Vật liệu đóng gói bán dẫn", "Giới thiệu về đóng gói bán dẫn"]};
const EXTRA_SUBJECTS=[];
// Giữ thứ tự ID môn cũ trong ngân hàng câu hỏi, tách khỏi chương trình học.
const legacyCatalogCourses = {
  semiconductor: [['Thực tập tốt nghiệp'], ['Đề án tốt nghiệp']],
  'Điều khiển và tự động hóa': [['Thực tập tốt nghiệp và tốt nghiệp']],
  uav: [['Đồ án tốt nghiệp']],
};
for(const [key,plan] of Object.entries(EXTRA_PLANS)) for(const [name] of plan.flat().concat(legacyCatalogCourses[key] || [], key==='semiconductor'?Object.values(SEMI_OPTIONS).flat().map(n=>[n]):[])) {if(/^Học phần tự chọn \d/.test(name)||SEED_SUBJECTS.some(s=>s.name.toLowerCase()===name.toLowerCase()))continue;const sub={id:'extra-'+(EXTRA_SUBJECTS.length+1),name,code:'',icon:'▤',group:key==='semiconductor'?'Vi mạch bán dẫn':'Tự động hóa',desc:'Đang cập nhật ngân hàng câu hỏi.'};EXTRA_SUBJECTS.push(sub);SEED_SUBJECTS.push(sub);}

// V7: New D25 plans; append after V6 registration to preserve existing IDs.
Object.assign(EXTRA_PLANS,{"uav": [[["Nhập môn Công nghệ số và Ứng dụng AI", 2], ["Giải tích 1", 3], ["Đại số", 3], ["Vật lý 1 và thí nghiệm", 4]], [["Tiếng Anh (Course 1)", 4], ["Giải tích 2", 3], ["Vật lý 2 và thí nghiệm", 4], ["Cơ sở lập trình", 3], ["Nhập môn điều khiển và tự động hóa", 2], ["Mạch điện", 3]], [["Triết học Mác - Lênin", 3], ["Tiếng Anh (Course 2)", 4], ["Xác suất thống kê", 2], ["Toán kỹ thuật", 3], ["Phần mềm mô phỏng", 3], ["Linh kiện và mạch điện tử", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 3)", 4], ["Cơ sở điều khiển tự động", 3], ["Cấu trúc dữ liệu và giải thuật", 3], ["Điện tử số", 3], ["Xử lý tín hiệu số", 3]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Kỹ thuật đo điện", 2], ["Vi điều khiển", 3], ["CAD/CAM ứng dụng", 3], ["Điện tử công suất", 3], ["Thực hành cơ sở", 3]], [["Tư tưởng Hồ Chí Minh", 2], ["Pháp luật và sở hữu trí tuệ", 2], ["Hệ thống thông tin và trạm điều khiển mặt đất", 3], ["Tự chọn 1", 3], ["Tự chọn 2", 3], ["Tự chọn 3", 2], ["Tự chọn 4", 3]], [["Phương pháp luận nghiên cứu khoa học", 2], ["Mô hình hóa và mô phỏng động lực học", 3], ["Đồ án 1", 2], ["Hệ thống định vị và dẫn đường", 3], ["Hệ thống điều khiển cho phương tiện tự hành", 3], ["Tự chọn 5", 3]], [["Hệ thống năng lượng cho phương tiện tự hành", 3], ["Đồ án 2", 3], ["Thiết kế hệ thống tự hành", 3], ["Ứng dụng AI cho hệ thống tự hành", 3], ["Tự chọn 6", 2], ["Thực tập chuyên sâu", 3]]], "telecom": [[["Triết học Mác - Lênin", 3], ["Nhập môn Công nghệ số và Ứng dụng AI", 2], ["Giải tích 1", 3], ["Đại số", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 1)*", 4], ["Tin học cơ sở 2", 2], ["Giải tích 2", 3], ["Vật lý 1 và thí nghiệm", 4], ["Xác suất thống kê", 2]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 2)", 4], ["Vật lý 2 và thí nghiệm", 4], ["Lý thuyết mạch", 3], ["Linh kiện và mạch điện tử", 3], ["Tín hiệu và hệ thống", 3]], [["Tư tưởng Hồ Chí Minh", 2], ["Tiếng Anh (Course 3)", 4], ["Pháp luật và sở hữu trí tuệ", 2], ["Điện tử số", 3], ["Lý thuyết truyền tin", 3], ["Kỹ thuật siêu cao tần", 3]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Toán rời rạc", 3], ["Kiến trúc máy tính", 2], ["Kỹ thuật lập trình", 3], ["Kỹ thuật vi xử lý", 3], ["Truyền sóng và anten", 3]], [["Hệ điều hành", 2], ["Công nghệ phần mềm", 2], ["Cấu trúc dữ liệu và giải thuật", 3], ["Kỹ thuật mạng truyền thông", 3], ["Kỹ thuật thông tin quang", 3], ["Kỹ thuật thông tin vô tuyến", 3], ["Mô phỏng hệ thống truyền thông", 2]], [["Phương pháp luận nghiên cứu khoa học", 2], ["Cơ sở dữ liệu", 3], ["Mạng truyền thông quang", 3], ["Thông tin di động", 3], ["An toàn mạng thông tin", 3], ["Internet và các giao thức", 3], ["Thực tập cơ sở", 2]], [["Điện toán đám mây", 3, "TEL1494"], ["Lập trình hướng đối tượng", 3, "TEL1448"], ["Tự chọn 1", 3], ["Tự chọn 2", 3], ["Tự chọn 3", 3], ["Tự chọn 4", 3], ["Tự chọn 5", 3]]]});
for(const key of ["uav","telecom"]) for(const [name] of EXTRA_PLANS[key].flat().concat(legacyCatalogCourses[key] || [])) {if(/^Tự chọn \d/.test(name)||SEED_SUBJECTS.some(s=>s.name.toLowerCase()===name.toLowerCase()))continue;const sub={id:"extra-"+(EXTRA_SUBJECTS.length+1),name,code:"",icon:"▤",group:key==="uav"?"UAV và Robot":"Điện tử viễn thông",desc:"Đang cập nhật ngân hàng câu hỏi."};EXTRA_SUBJECTS.push(sub);SEED_SUBJECTS.push(sub);}

// Mã học phần từ dữ liệu cung cấp; giữ INT13185 của D24.
const COURSE_CODES = {
  "Mạch điện": "ELE1342",
  "Nhập môn điều khiển và TĐH": "ELE1340",
  "Nhập môn điều khiển và tự động hóa": "ELE1340",
  "Kỹ thuật điện tử": "ELE1343",
  "Ngôn ngữ lập trình C++": "INT1339",
  "Phần mềm mô phỏng": "ELE1341",
  "Kỹ thuật đo điện": "ELE1344",
  "Hình họa và vẽ kĩ thuật": "ELE13135",
  "Hệ thống thủy lực - khí nén": "ELE13115",
  "Vi điều khiển": "ELE1348",
  "Xử lý ảnh": "INT13146",
  "Kỹ năng làm việc nhóm": "SKD1102",
  "Kỹ năng thuyết trình": "SKD1101",
  "Giáo dục thể chất 1": "BAS1106",
  "Giáo dục thể chất 2": "BAS1107",
"Giải tích 1":"BAS1203","Đại số":"BAS1201","Tin học cơ sở 1":"INT1154","Triết học Mác - Lênin":"BAS1150","Xác suất thống kê":"BAS1226","Nhập môn kỹ thuật điện tử":"ELE1386","Giải tích 2":"BAS1204","Vật lý 1 và thí nghiệm":"BAS1224","Kinh tế chính trị Mác - Lênin":"BAS1151","Tin học cơ sở 2":"INT1155","Toán kỹ thuật":"BAS1221","Cơ sở đo lường điện tử":"ELE1305","Cấu kiện điện tử":"ELE13100","Vật lý 2 và thí nghiệm":"BAS1225","Chủ nghĩa xã hội Khoa học":"BAS1152","Xử lý tín hiệu số":"ELE13101","Lý thuyết mạch":"ELE1318","Điện tử số":"ELE1309","Điện tử tương tự":"ELE1310","Tư tưởng Hồ Chí Minh":"BAS1122","Pháp luật đại cương":"BSA1221","Lịch sử Đảng Cộng sản Việt Nam":"BAS1153","Lý thuyết thông tin":"ELE1319","Cấu trúc dữ liệu và giải thuật":"INT13185","Cơ sở điều khiển tự động":"ELE1304","Lý thuyết trường điện từ và siêu cao tần":"ELE1320","Kiến trúc máy tính":"INT13145","Đồ án thiết kế mạch điện tử":"ELE1412","Truyền thông số":"ELE1428","Điện tử công suất":"ELE1308","Kỹ thuật vi xử lý":"ELE1317","Mạng máy tính":"INT1336","Thiết kế logic số":"ELE1426","Thực hành cơ sở":"OTC1301","CAD/CAM":"ELE1401","Cơ sở đóng gói và dải mạch":"ELE14112","Đồ án thiết kế hệ thống số":"ELE1411","Phương pháp luận nghiên cứu khoa học":"SKD1108","Thiết kế hệ thống VLSI":"ELE1423","Hệ thống nhúng":"ELE1415","Thiết kế vi mạch số":"ELE14107","Chuyên đề công nghệ bán dẫn":"ELE14108","Thị giác máy tính":"ELE1422","Hệ điều hành nhúng":"ELE1487","Mạng cảm biến":"ELE14102","Thiết kế vi mạch tương tự":"ELE14109","Thực tập chuyên sâu":"ELE14116","Thiết bị ngoại vi và kỹ thuật ghép nối":"ELE1427","Nhập môn trí tuệ nhân tạo":"INT1341","Tiếng Anh (Course 3 Plus)":"BAS1160","Tiếng Anh (Course 1)":"BAS1157","Tiếng Anh (Course 1)*":"BAS1157","Tiếng Anh (Course 1) (*)":"BAS1157","Tiếng Anh (Course 2)":"BAS1158","Tiếng Anh (Course 3)":"BAS1159","Thực tập tốt nghiệp":"ELE2019","Đồ án tốt nghiệp":"ELE1437","Kỹ năng đổi mới sáng tạo":"SKD1111","Cơ sở lập trình":"INT11206","Nhập môn Công nghệ số và Ứng dụng AI":"INT11205","Pháp luật và sở hữu trí tuệ":"BAS12117","Nhập môn điện tử và vi mạch bán dẫn":"ELE13136","Vật lý bán dẫn":"BAS1278","Linh kiện và mạch điện tử":"ELE13105","Cơ học lượng tử":"ELE13141"};
const COURSE_CODE_ALIASES = {"Cấu trúc dữ liệu và giải thuật":"INT1306"};
const COURSE_CODES_CASE = Object.fromEntries(Object.entries(COURSE_CODES).map(([n,code])=>[n.toLowerCase().trim(),code]));
function courseCode(name) { return COURSE_CODES_CASE[String(name ?? "").toLowerCase().trim()] || ""; }
function applyCourseCodes(subjects) { for (const sub of subjects) { const code = courseCode(sub.name); if (code) sub.code = code; } }
// Add shared links here, keyed by exact course name.
// Thêm đề bằng một dòng { label: "Chương 1", url: "https://azota.vn/..." }.
const COURSE_AZOTA_EXAMS = {
  "Triết học Mác - Lênin": [
    { label: "Chương 1", url: "" },
    { label: "Chương 2", url: "" },
    { label: "Chương 3", url: "" },
    { label: "Tổng hợp 3 chương", url: "" },
  ],
  "Kinh tế chính trị Mác - Lênin": [{ label: "Tổng hợp", url: "" }],
  "Chủ nghĩa xã hội Khoa học": [{ label: "Tổng hợp", url: "" }],
  "Tư tưởng Hồ Chí Minh": [{ label: "Tổng hợp", url: "" }],
  "Pháp luật đại cương": [{ label: "Tổng hợp", url: "" }],
  "Lịch sử Đảng Cộng sản Việt Nam": [{ label: "Tổng hợp", url: "" }],
  "Cơ sở đo lường điện tử": [{ label: "Tổng hợp", url: "" }],
  "Lý thuyết mạch": [{ label: "Tổng hợp", url: "" }],
  "Điện tử tương tự": [{ label: "Tổng hợp", url: "" }],
};
const COURSE_DRIVE_LINKS = {
  "Thiết bị ngoại vi và kỹ thuật ghép nối": "https://drive.google.com/drive/u/0/folders/10yufWwxm-3Rqx-G5xA8eEnveiC5-h-67",
  "Nhập môn trí tuệ nhân tạo": "https://drive.google.com/drive/u/0/folders/1Z-W1nyMyxOykc2YkcrDlp1-aPJnrcTzH",
  "Đồ án thiết kế hệ thống nhúng": "https://drive.google.com/drive/u/0/folders/1UVo-wbs88o_K3H8Q0OMWE_pdUfOThdgN",
  "Kỹ năng làm việc nhóm": "https://drive.google.com/drive/u/0/folders/1GBk-7BXiQ7dl1STdjbBwYUQFljl-SC8g",
  "Cơ sở lập trình": "https://drive.google.com/drive/u/0/folders/1SxNcskCPGB-WM-dlP44n41E8cIyXNDX4",
  "Kỹ năng thuyết trình": "https://drive.google.com/drive/u/0/folders/1mm5du9lSFCdTA1BzXi6RUM94yDdU7sUe",
  "Nhập môn điều khiển và TĐH": "https://drive.google.com/drive/u/0/folders/1PGSYaBpIettYPjR8-lFDqTEJrN3S4bmB",
  "Mạch điện": "https://drive.google.com/drive/u/0/folders/1nR8BZGUR7j7TBApXr0iiBCvZJJIJkUNr",
  "Nhập môn điều khiển và tự động hóa": "https://drive.google.com/drive/u/0/folders/1PGSYaBpIettYPjR8-lFDqTEJrN3S4bmB",
  "Kỹ thuật điện tử": "https://drive.google.com/drive/u/0/folders/17v1jmbdTrXEfV8JGg52MHZfLO6An0URB",
  "Ngôn ngữ lập trình C++": "https://drive.google.com/drive/u/0/folders/1qqtvmqV70n45NuHE71LRxZtKilryk4Wu",
  "Phần mềm mô phỏng": "https://drive.google.com/drive/u/0/folders/1DxnDBPgcejgqy6RSV7oNMmnRAVaFw5dB",
  "Kỹ thuật đo điện": "https://drive.google.com/drive/u/0/folders/1YZtIURhr1mVwTkfv8py22IJhepH6ipDi",
  "Hình họa và vẽ kĩ thuật": "https://drive.google.com/drive/u/0/folders/1Fdv63iwTgk0SVbhAA1zcDI7eGi1WpDKA",

  "Đồ án thiết kế mạch điện tử": "https://drive.google.com/drive/u/0/folders/1LQsm6DZ2JQX5eLTxD5dHkeeq6m5MHVeB",
  "Điện tử công suất": "https://drive.google.com/drive/u/0/folders/188MtmLmqcxTR_GjvX7GdftaOkrVMrtDw",
  "Truyền thông số": "https://drive.google.com/drive/u/0/folders/1Av8lJbIjye9AkvO-PY36SRjZ__orjtnn",
  "Kỹ thuật vi xử lý": "https://drive.google.com/drive/u/0/folders/12llOzCtwQhqm2ruwYl-4Q7gts1Ra49pm",
  "Mạng máy tính": "https://drive.google.com/drive/u/0/folders/1NzDsMWt8KdeIqIhrphS3Nzj3MGnwiZck",
  "Thiết kế logic số": "https://drive.google.com/drive/u/0/folders/1ax9C51owLhucjhkVMOHT_SaDvQK9QHD5",
  "Thực hành cơ sở": "https://drive.google.com/drive/u/0/folders/13LSIc6xCgm8OgBMekWoXNOYKUAYWFlmJ",
  "CAD/CAM": "https://drive.google.com/drive/u/0/folders/1-4cV-kW-j-rbzaFzAZUvG1g_l15KETuI",
  "Cơ sở đóng gói và dải mạch": "https://drive.google.com/drive/u/0/folders/1g0umVEAsostTIEwwcyiqsmUuvl95vvKF",
  "Thiết kế vi mạch số": "https://drive.google.com/drive/u/0/folders/12F1e6VU8ZwthVU80AN873KC3PVFpFwNH",
  "Đồ án thiết kế hệ thống số": "https://drive.google.com/drive/u/0/folders/1brgagro_eqmpt3yq3JdpWDwL9lBQVFZu",
  "Phương pháp luận nghiên cứu khoa học": "https://drive.google.com/drive/u/0/folders/1TSS55OPs0XTa3hqu5VbbhbyMby7wfqHe",
  "Thiết kế hệ thống VLSI": "https://drive.google.com/drive/u/0/folders/11aP3XouARzjAm1fico3mt4w2sv-v4cG8",
  "Hệ thống nhúng": "https://drive.google.com/drive/u/0/folders/1LaZXHsSc_5HTZtLp2oD1lxIf6nZgn0PT",
  "Chuyên đề công nghệ bán dẫn": "https://drive.google.com/drive/u/0/folders/1QaH3setsp_mvXaB5lu1BmZ5dPDQys0YZ",
  "Thiết kế vi mạch tương tự": "https://drive.google.com/drive/u/0/folders/1yePch-7SeCnsGmRjsgMolq2ltJEmEyig",
  "Thực tập chuyên sâu": "https://drive.google.com/drive/u/0/folders/1ftTd1Cckl43lxhN29Lkrt7bAztjbjbSY",
  "Thị giác máy tính": "https://drive.google.com/drive/u/0/folders/14muRJIVc_uKsypkkkdPW0B7I1dx70O5p",
  "Mạng cảm biến": "https://drive.google.com/drive/u/0/folders/14811ajiGBnlvfrtrb7up6in2xGIyezIA",
  "Hệ điều hành nhúng": "https://drive.google.com/drive/u/0/folders/1N6rB4aGzsoXYA4IMsFrmS18Z6hh8X8Th",
  "Giải tích 1": "https://drive.google.com/drive/u/0/folders/1T-wbL707-RPoJrFAMDLijbbBSg0E5n6O",
  "Đại số": "https://drive.google.com/drive/u/0/folders/1tHmnIL1d2mbP2ZlkTnbhH88bRFK5N0oU",
  "Tin học cơ sở 1": "https://drive.google.com/drive/u/0/folders/10XMSEKZcdoXE3PJxLSVO6P-K0CBX3noH",
  "Triết học Mác - Lênin": "https://drive.google.com/drive/u/0/folders/1bcbP-7Hy465ASb3Ixs_1R-2fNFDLUtBo",
  "Xác suất thống kê": "https://drive.google.com/drive/u/0/folders/14AahPh7rE3gt6DrnaDpAxBtrZ7tjy_Zv",
  "Nhập môn kỹ thuật điện tử": "https://drive.google.com/drive/u/0/folders/1PFbywXVFde3-dOZPOr4erUnjCyqmvyLQ",
  "Giải tích 2": "https://drive.google.com/drive/u/0/folders/1QF3osWR0aHrcKyX8ULgCCOSNZlxpZ1i5",
  "Vật lý 1 và thí nghiệm": "https://drive.google.com/drive/u/0/folders/1nY0U4xY-amrXgRY0tNsZneXlW1AhFUoU",
  "Kinh tế chính trị Mác - Lênin": "https://drive.google.com/drive/u/0/folders/15y0OZ4kuErO9y1QA61araw0qhany-0ot",
  "Tin học cơ sở 2": "https://drive.google.com/drive/u/0/folders/1wOW5jOuuvuBg0QtRSqXcWbcQeHYRDR44",
  "Toán kỹ thuật": "https://drive.google.com/drive/u/0/folders/1n6jV9Z1sCdU-4eYbxCOnw6Ywv4AcOtku",
  "Cơ sở đo lường điện tử": "https://drive.google.com/drive/u/0/folders/1GNcs25bJtLN1kaq-tixpv6f9VvG-Hek2",
  "Cấu kiện điện tử": "https://drive.google.com/drive/u/0/folders/1kQiMsYAyTgD3RmyFNWaZqnX540BSsddS",
  "Vật lý 2 và thí nghiệm": "https://drive.google.com/drive/u/0/folders/1Glt0M4-Sgv3ftEgkB0PnCGs4BNb2jYxA",
  "Chủ nghĩa xã hội Khoa học": "https://drive.google.com/drive/u/0/folders/1BbSyJan5WBUD_oEodJ8YPorfr2Q6ea1x",
  "Xử lý tín hiệu số": "https://drive.google.com/drive/u/0/folders/140H4IKICByQvaPlyCcA83calV9sO6JEF",
  "Lý thuyết mạch": "https://drive.google.com/drive/u/0/folders/1-E-T7sV0PdcYNGJZzttSdVP7YPX6HZgk",
  "Điện tử số": "https://drive.google.com/drive/u/0/folders/1dIfDdFNgn5hGz-fdT7INFpxGzOUm9Xjg",
  "Điện tử tương tự": "https://drive.google.com/drive/u/0/folders/1WoMfH627ruL7HNEmnTb8pvrGLl8XorEj",
  "Tư tưởng Hồ Chí Minh": "https://drive.google.com/drive/u/0/folders/1FoEWe2mQ59shWYQMQA_PpWYUz6OkeKAZ",
  "Pháp luật đại cương": "https://drive.google.com/drive/u/0/folders/1ekbxhqIL7V9yr-ReSO8Bhl-pTxCUiV4I",
  "Pháp luật và sở hữu trí tuệ": "https://drive.google.com/drive/u/0/folders/1ekbxhqIL7V9yr-ReSO8Bhl-pTxCUiV4I",
  "Lịch sử Đảng Cộng sản Việt Nam": "https://drive.google.com/drive/u/0/folders/1BPdCnw_V6LZitP2riunRsKsu2itYOc3f",
  "Lý thuyết thông tin": "https://drive.google.com/drive/u/0/folders/1FrxDkkJeQSgH57uG3Nq37-CxiGOlfNiB",
  "Cấu trúc dữ liệu và giải thuật": "https://drive.google.com/drive/u/0/folders/1tTGTgbrMrCjmMVrtQuwZKfCTOVbA1BI2",
  "Lý thuyết trường điện từ và siêu cao tần": "https://drive.google.com/drive/u/0/folders/1qmnZxMn-EyLHYTXGCvcLptE19Sa3fKJc",
  "Kiến trúc máy tính": "https://drive.google.com/drive/u/0/folders/12jR9yL0ZItSKQtTfzIx8Kk9mt9qKnttf",
  "Cơ sở điều khiển tự động": "https://drive.google.com/drive/u/0/folders/1SZzSBGTO0z7ya4peJ-bF4mLoAAxOj5w6",
  "Nhập môn Công nghệ số và Ứng dụng AI": "https://drive.google.com/drive/u/0/folders/10XMSEKZcdoXE3PJxLSVO6P-K0CBX3noH"
};

// V19: D25/D26 electronics curricula.
EXTRA_PLANS.semiconductor[3] = [
  ["Lý thuyết trường điện từ và siêu cao tần",3,"ELE1320"],
  ["Kinh tế chính trị Mác - Lênin",2,"BAS1151"],
  ["Điện tử số",3,"ELE1309"],
  ["Xử lý tín hiệu số",3,"ELE13101"],
  ["Vật liệu và công nghệ bán dẫn",3,"ELE13139"],
  ["Kỹ năng làm việc nhóm",1,"SKD1102"],
  ["Tiếng Nhật",2,"BAS1182"],
];

// Cập nhật học kỳ 8 sau khi đăng ký danh mục để giữ ID các môn đã lưu.
EXTRA_PLANS['Điều khiển và tự động hóa'][7] = [
  ["Lập trình điều khiển với Python", 2, "ELE1468"],
  ["Hệ thống điều khiển số cho máy điện",2,"ELE1451"],
  ["Thực hành chuyên sâu (ĐK&TĐH)",3,"ELE1483"],
  ["Đồ án tự động hóa",2,"ELE1471"],
  ["Chuyên đề tự động hóa",2,"ELE1474"],
  ["Hệ thống giám sát điều khiển và thu thập dữ liệu",3,"ELE14122"],
  ["Hệ thống điều khiển phân tán",3,"ELE14124"],
];

// Danh sách tự chọn theo các trang đào tạo PTIT trong PROGRAMS.
// Viễn thông: Mạng và dịch vụ Internet, QĐ 949/QĐ-HV, trang 11.
const telecomNetwork = ['SDN & NFV', 'Công nghệ vô tuyến thế hệ mới', 'Hệ thống nhúng IoT',
  'Học máy và ứng dụng', 'Công nghệ mạng truyền thông tiên tiến', 'Quản trị mạng'];
const telecomIoT = ['Mạng truyền thông vô tuyến', 'Kiến trúc và giao thức IoT',
  'Mạng cảm biến không dây', 'Tự động hóa mạng', 'Lưu trữ và phân tích dữ liệu'];
const TELECOM_OPTIONS = [telecomNetwork, telecomNetwork, telecomIoT, telecomIoT,
  ['Thiết kế và hiệu năng mạng', 'Công nghệ truyền thông dữ liệu', 'Phát triển ứng dụng truyền thông']];
const AUTOMATION_OPTIONS = {
  'Điều khiển và tự động hóa': ['Quản lý dự án công nghiệp', 'Kỹ thuật công nghiệp 4.0',
    'Điều khiển hiện đại', 'Hệ thống cung cấp điện', 'Kỹ thuật điện lạnh',
    'Hệ thống điều khiển số cho máy điện', 'Học sâu', 'Máy học', 'Lập trình điều khiển với Python'],
  'Robot và Trí tuệ nhân tạo': ['Quản lý dự án công nghiệp', 'Dữ liệu lớn', 'Hệ điều hành cho rô bốt',
    'Internet vạn vật', 'Lập trình điều khiển với Python', 'Thiết kế kiểu dáng công nghiệp',
    'Tương tác người máy', 'Điều khiển hiện đại'],
};
const UAV_OPTIONS = [
  ['Cơ học ứng dụng cho phương tiện tự hành', 'Cơ học ứng dụng'],
  ['Cảm biến và cơ cấu chấp hành robot', 'Cảm biến và cơ cấu chấp hành'],
  ['Robot công nghiệp', 'Lập trình điều khiển với Python', 'Hệ điều hành cho Robot', 'Hệ thống điều khiển phi tuyến'],
  ['Thị giác máy tính và ứng dụng', 'Xử lý ảnh'],
  ['Lập trình robot', 'Giải thuật cho robot thông minh'],
  ['Học tăng cường ứng dụng', 'Điều khiển hiện đại', 'Hệ thống robot đa tác tử', 'Điều hướng robot nâng cao'],
];
function curriculumOptions(major, track, name) {
  const index = Number(name.split(' ').pop()) - 1;
  const courses = (names, tc) => (names || []).map(n => [n, tc]);
  switch (major) {
    case 'electronics': return ELECTRONICS_OPTIONS;
    case 'semiconductor': return name !== 'Học phần tự chọn 5'
      ? courses(SEMI_OPTIONS[name], 3) : SEMI_FINAL_OPTIONS;
    case 'automation': return courses(AUTOMATION_OPTIONS[track], 2);
    case 'telecom': return courses(TELECOM_OPTIONS[index], 3);
    case 'uav': return courses(UAV_OPTIONS[index], index === 5 ? 2 : 3);
    default: return [];
  }
}
const SEMI_FINAL_OPTIONS = [
  ['Thiết kế vi mạch tín hiệu trộn', 2], ['Thiết kế vi mạch cao tần', 2], ['Quản lý dự án', 2],
  ['Máy tính lượng tử', 2], ['Công nghệ MEMS/NEMS', 2], ['Công nghệ phòng sạch', 2],
  ['Khởi nghiệp', 2], ['Đổi mới sáng tạo và chuyển đổi số', 2], ['Quang tử', 2],
  ['Đồ án thiết kế mạch điện tử', 2], ['Quang điện tử', 3], ['Quang bán dẫn', 3],
  ['Nhập môn Trí tuệ nhân tạo', 3], ['Hệ điều hành nhúng', 3],
  ['Công nghệ plasma trong chế tạo bán dẫn', 3], ['Phương pháp phân tích khuyết tật bán dẫn', 3],
];
const D25_ELECTRONICS={"Điện tử máy tính": [[["Nhập môn Công nghệ số và Ứng dụng AI", 2], ["Giải tích 1", 3], ["Đại số", 3], ["Vật lý 1 và thí nghiệm", 4], ["Nhập môn kỹ thuật điện tử", 3]], [["Tiếng Anh (Course 1) (*)", 4], ["Cơ sở lập trình", 3], ["Giải tích 2", 3], ["Vật lý 2 và thí nghiệm", 4], ["Xác suất thống kê", 2], ["Cấu kiện điện tử", 3]], [["Triết học Mác - Lênin", 3], ["Tiếng Anh (Course 2)", 4], ["Toán kỹ thuật", 3], ["Pháp luật và sở hữu trí tuệ", 2], ["Lý thuyết mạch", 3], ["Cấu trúc dữ liệu và giải thuật", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 3)", 4], ["Điện tử số", 3], ["Điện tử tương tự", 3], ["Xử lý tín hiệu số", 3], ["Lý thuyết trường điện từ và siêu cao tần", 3]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Lý thuyết thông tin", 3], ["Cơ sở điều khiển tự động", 3], ["Thiết kế logic số", 3], ["Đồ án thiết kế mạch điện tử", 2], ["Kiến trúc máy tính", 3]], [["Tư tưởng Hồ Chí Minh", 2], ["Phương pháp luận nghiên cứu khoa học", 2], ["Kỹ thuật vi xử lý", 3], ["Nhập môn trí tuệ nhân tạo", 3], ["Thực hành cơ sở", 3], ["Điện tử công suất", 3], ["Truyền thông số", 2]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Hệ thống nhúng", 3], ["Thiết kế hệ thống VLSI", 3], ["Đồ án thiết kế hệ thống số", 3], ["CAD/CAM", 3], ["Học phần tự chọn 1", 5]], [["Đồ án thiết kế hệ thống nhúng", 2], ["Hệ điều hành nhúng", 3], ["Mạng cảm biến", 3], ["Thực tập chuyên sâu", 3], ["Học phần tự chọn 2", 5]]], "Thiết kế vi mạch": [[["Nhập môn Công nghệ số và Ứng dụng AI", 2], ["Giải tích 1", 3], ["Đại số", 3], ["Vật lý 1 và thí nghiệm", 4], ["Nhập môn kỹ thuật điện tử", 3]], [["Tiếng Anh (Course 1) (*)", 4], ["Cơ sở lập trình", 3], ["Giải tích 2", 3], ["Vật lý 2 và thí nghiệm", 4], ["Xác suất thống kê", 2], ["Cấu kiện điện tử", 3]], [["Triết học Mác - Lênin", 3], ["Tiếng Anh (Course 2)", 4], ["Toán kỹ thuật", 3], ["Pháp luật và sở hữu trí tuệ", 2], ["Lý thuyết mạch", 3], ["Cấu trúc dữ liệu và giải thuật", 3]], [["Kinh tế chính trị Mác - Lênin", 2], ["Tiếng Anh (Course 3)", 4], ["Điện tử số", 3], ["Điện tử tương tự", 3], ["Xử lý tín hiệu số", 3], ["Lý thuyết trường điện từ và siêu cao tần", 3]], [["Chủ nghĩa xã hội Khoa học", 2], ["Tiếng Anh (Course 3 Plus)", 2], ["Lý thuyết thông tin", 3], ["Cơ sở điều khiển tự động", 3], ["Thiết kế logic số", 3], ["Đồ án thiết kế mạch điện tử", 2], ["Kiến trúc máy tính", 3]], [["Tư tưởng Hồ Chí Minh", 2], ["Phương pháp luận nghiên cứu khoa học", 2], ["Kỹ thuật vi xử lý", 3], ["Nhập môn trí tuệ nhân tạo", 3], ["Thực hành cơ sở", 3], ["Điện tử công suất", 3], ["Truyền thông số", 2]], [["Lịch sử Đảng Cộng sản Việt Nam", 2], ["Hệ thống nhúng", 3], ["Đồ án thiết kế hệ thống số", 2], ["Thiết kế hệ thống VLSI", 3], ["CAD/CAM", 3], ["Học phần tự chọn 1", 3]], [["Thiết kế vi mạch tương tự", 3], ["Thiết kế vi mạch số", 3], ["Cơ sở đóng gói và dải mạch", 2], ["Thực tập chuyên sâu", 3], ["Học phần tự chọn 1", 3]]]};
const ELECTRONICS_OPTIONS=[["Thiết bị ngoại vi và kỹ thuật ghép nối", 2], ["Kỹ thuật logic khả trình PLC", 2], ["Thiết kế vi mạch số", 3], ["Cảm biến và cơ cấu chấp hành", 2], ["Thị giác máy tính", 3], ["Thiết kế điện tử tiên tiến", 2], ["Mạng máy tính", 3], ["Cơ sở dữ liệu", 3], ["Kinh tế vi mô", 3], ["Chuyên đề công nghệ bán dẫn", 2], ["Xử lý ảnh và ứng dụng", 3], ["Học sâu và Ứng dụng trong Xử lý tín hiệu", 3], ["Đổi mới sáng tạo và Chuyển đổi số", 2], ["Quản lý dự án", 2]];
for(const [name] of Object.values(D25_ELECTRONICS).flat(2).concat(ELECTRONICS_OPTIONS)){if(/^Học phần tự chọn/.test(name)||SEED_SUBJECTS.some(s=>s.name.toLowerCase()===name.toLowerCase()))continue;SEED_SUBJECTS.push({id:"v19-"+SEED_SUBJECTS.length,name,code:"",icon:"▤",group:"Điện tử",desc:"Đang cập nhật tài liệu."});}

