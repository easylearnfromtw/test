// Local shopfronts and station nameplates. The 2 x 4 atlas serves a whole
// district, including the signs placed directly on landmark facades.
const titles={
  tainan:[['安平古堡','FORT ZEELANDIA'],['樹屋','ANPING TREE HOUSE'],['府城','TAINAN'],['神農街','SHENNONG ST'],['赤崁樓','CHIKAN TOWER'],['林百貨','HAYASHI'],['孔廟','CONFUCIUS TEMPLE'],['奇美博物館','CHIMEI MUSEUM']],
  kaohsiung:[['蓮池潭','LOTUS POND'],['龍虎塔','DRAGON & TIGER'],['高雄','KAOHSIUNG'],['美麗島','FORMOSA BOULEVARD'],['愛河','LOVE RIVER'],['鹽埕','YANCHENG'],['駁二','PIER-2'],['亞洲新灣區','ASIA NEW BAY AREA']],
  chongqing:[['洪崖洞','HONGYADONG'],['千厮门','QIANSIMEN'],['朝天门','CHAOTIANMEN'],['两江','TWO RIVERS'],['解放碑','JIEFANGBEI'],['十八梯','SHIBATI'],['人民广场','PEOPLE’S SQUARE'],['李子坝','LIZIBA']],
  miami:[['MIAMI','SOUTH BEACH'],['OCEAN','OCEAN DRIVE'],['ART DECO','HISTORIC DISTRICT'],['LINCOLN','LINCOLN ROAD'],['VENETIAN','ISLANDS'],['BISCAYNE','BAY'],['BAYSIDE','MARKETPLACE'],['BRICKELL','FINANCIAL DISTRICT']],
  london:[['WESTMINSTER','BRIDGE ROAD'],['THE MALL','ST JAMES’S'],['LONDON','TRAFALGAR SQUARE'],['COVENT GARDEN','MARKET'],['THE STRAND','CHARING CROSS'],['FLEET ST','CITY OF LONDON'],['ST PAUL’S','CATHEDRAL'],['TOWER HILL','RIVER THAMES']],
  capetown:[['KAAPSTAD','CAPE TOWN'],['GREEN POINT','STADIUM'],['V&A','WATERFRONT'],['CLOCK TOWER','VICTORIA BASIN'],['BO-KAAP','WALE STREET'],['CITY HALL','GRAND PARADE'],['GARDENS','GOVERNMENT AVENUE'],['TAFELBERG','TABLE MOUNTAIN']],
  lasvegas:[['WELCOME','LAS VEGAS'],['THE STRIP','LAS VEGAS BLVD'],['SUNSET','NEVADA'],['SHOWTIME','LIVE MUSIC'],['FLAMINGO','ROAD'],['SANDS','AVENUE'],['PARADISE','ROAD'],['NEON','AFTER DARK']],
  macau:[['大三巴','RUÍNAS DE SÃO PAULO'],['議事亭前地','LARGO DO SENADO'],['東望洋','GUIA'],['新馬路','ALMEIDA RIBEIRO'],['媽閣','BARRA'],['南灣湖','LAGO NAM VAN'],['氹仔','TAIPA'],['路氹','COTAI']],
  giza:[["الجيزة","GIZA"],["خوفو","KHUFU"],["خفرع","KHAFRE"],["منقرع","MENKAURE"],["أبو الهول","GREAT SPHINX"],["الأهرامات","PYRAMIDS"],["مصر","EGYPT"],["القاهرة","CAIRO"]],
  colosseum:[['ROMA','COLOSSEO'],['FORO','FORO ROMANO'],['TEVERE','PONTE SISTO'],['PANTHEON','PIAZZA DELLA ROTONDA'],['TREVI','FONTANA'],['SPAGNA','PIAZZA'],['CASTELLO','SANT’ANGELO'],['VATICANO','SAN PIETRO']],
  etoile:[['ÉTOILE','ARC DE TRIOMPHE'],['TERNES','AVENUE'],['MONCEAU','PARC'],['OPÉRA','GARNIER'],['PARIS','MONTMARTRE'],['VENDÔME','PLACE'],['CLICHY','PLACE'],['SACRÉ-CŒUR','BASILIQUE']],
  pyramid:[['LOUVRE','PYRAMIDE'],['PARIS','MUSÉE'],['SEINE','RIVE GAUCHE'],['ORSAY','MUSÉE'],['ARTS','PONT DES ARTS'],['CITÉ','NOTRE-DAME'],['INVALIDES','HÔTEL'],['EIFFEL','CHAMP DE MARS']],
  forbidden:[['太和殿','TAIHE DIAN'],['故宮','FORBIDDEN CITY'],['景山','JINGSHAN'],['北海','BEIHAI'],['鼓樓','DRUM TOWER'],['鐘樓','BELL TOWER'],['國子監','GUOZIJIAN'],['雍和宮','YONGHEGONG']],
  mutianyu:[['慕田峪','MUTIANYU'],['長城','GREAT WALL'],['箭扣','JIANKOU'],['正北樓','ZHENGBEILOU'],['山口','PASS'],['西稜','WEST RIDGE'],['山林','FOREST'],['燕山','YANSHAN']],
  iceland:[['SKÓGAR','SKÓGAFOSS'],['VÍK','VÍK Í MÝRDAL'],['ÍS','SÓLHEIMAJÖKULL'],['SANDUR','SÓLHEIMASANDUR'],['DYRHÓLAEY','LIGHTHOUSE'],['REYNISFJARA','BLACK SAND BEACH'],['KAFFI','BAKARÍ'],['SUÐURLAND','ROUTE 1']],
  newyork:[['NYC','NEW YORK CITY'],['BROADWAY','THEATRE DISTRICT'],['MIDTOWN','MANHATTAN'],['JAZZ','LIVE TONIGHT'],['FIFTH AVE','EMPIRE STATE'],['SOHO','CAST IRON DISTRICT'],['DOWNTOWN','LOWER MANHATTAN'],['TIMES SQ','BROADWAY  •  7 AV']],
  detroit:[['DETROIT','MOTOR CITY'],['BELLE ISLE','JAMES SCOTT FOUNTAIN'],['RIVERWALK','DETROIT RIVER'],['WOODWARD','MICHIGAN'],['FOX','THEATRE'],['MICHIGAN','CENTRAL STATION'],['CORKTOWN','MICHIGAN AVE'],['BASEBALL','DETROIT']],

  shanghai:[['外灘','THE BUND'],['南京東路','NANJING ROAD'],['人民廣場','PEOPLE’S SQUARE'],['上海','SHANGHAI'],['石庫門','SHIKUMEN'],['老茶館','TEA HOUSE'],['黃浦江','HUANGPU RIVER'],['靜安寺','JING’AN TEMPLE']],
  kyoto:[['伏見稻荷','FUSHIMI INARI'],['宇治川','UJI RIVER'],['背割堤','SEWARI BANK'],['山崎','YAMAZAKI'],['島本','SHIMAMOTO'],['高槻','TAKATSUKI'],['茨木','IBARAKI'],['萬博紀念館','EXPO ’70 PAVILION']],
  nanjing:[['總統府','PRESIDENTIAL PALACE'],['大行宮','DAXINGGONG'],['明故宮','MING PALACE'],['中山門','ZHONGSHAN GATE'],['中山植物園','BOTANICAL GARDEN'],['鐘山','PURPLE MOUNTAIN'],['銀杏路','GINKGO WALK'],['石象路','STONE ELEPHANT ROAD']],
  ginza:[['渋谷駅','SHIBUYA  ·  JR'],['スクランブル','SHIBUYA  CROSSING'],['東京','CITY  LIGHTS'],['池袋駅','IKEBUKURO  ·  JR'],['音楽堂','SOUND  GARDEN'],['銀座四丁目','GINZA  4'],['珈琲館','COFFEE  &  ROAST'],['有楽書店','BOOKS  &  RECORDS'],['東京大學','UNIVERSITY OF TOKYO'],['淺草寺','SENSŌ-JI']],
  taipei:[['臺北雙星','TAIPEI  TWIN  TOWERS'],['承恩門','NORTH  GATE'],['西門町','XIMENDING'],['艋舺龍山寺','LUNGSHAN  TEMPLE'],['萬華','WANHUA'],['永樂茶行','TAIWAN  TEA'],['錦記布莊','SINCE  1956'],['西門大戲院','CINEMA']],
  heping:[['基隆車站','KEELUNG  STATION'],['基隆港','PORT  OF  KEELUNG'],['廟口夜市','MIAOKOU'],['和平島','HEPING  ISLAND'],['正濱漁港','ZHENGBIN'],['海味小館','SEAFOOD'],['漁具行','MARINE  SUPPLY'],['船舶修理','SHIPYARD']],
  taroko:[['武嶺','WULING   3275 m'],['合歡山','HEHUANSHAN'],['大禹嶺','DAYULING'],['天祥','TIANXIANG'],['長春祠','ETERNAL  SPRING'],['太魯閣','TAROKO'],['花蓮','HUALIEN'],['清水斷崖','QINGSHUI  CLIFF']],
  penghu:[['山水沙灘','SHANSHUI  BEACH'],['馬公港','MAGONG  PORT'],['澎湖跨海大橋','PENGHU  BRIDGE'],['白沙','BAISHA'],['二崁聚落','ERKAN'],['西嶼','XIYU'],['魚市','FISH  MARKET'],['漁翁島燈塔','YUWENGDAO  LIGHTHOUSE']],
  hongkong:[['昂坪','NGONG  PING'],['東涌站','TUNG  CHUNG'],['青馬大橋','TSING  MA  BRIDGE'],['九龍','KOWLOON'],['尖沙咀','TSIM  SHA  TSUI'],['星光大道','AVENUE  OF  STARS'],['金華冰室','TEA  RESTAURANT'],['港灣藥房','PHARMACY']]
};
export function districtSigns(c,g){
  const labels=titles[c.id];
  const base=['#193b56','#a51c32','#174869','#135049','#78402a','#cf391a','#226c74','#4c2948'];
  const urban=c.voyage||c.usCity||c.tokyo||c.id==='taipei'||c.id==='hongkong';
  for(let i=0;i<labels.length;i++){
    const x=i%2*768,y=(i>>1)*256;
    g.save();g.translate(x,y);g.beginPath();g.rect(0,0,768,256);g.clip();
    const gradient=g.createLinearGradient(10,0,720,250);
    gradient.addColorStop(0,base[i%8]);gradient.addColorStop(1,urban?['#0b2539','#60204d','#167da4','#113627'][i%4]:'#113a43');
    g.fillStyle=gradient;g.fillRect(0,0,768,256);
    if(c.tokyo&&(i===1||i===2)){
      const light=g.createRadialGradient(432,200,0,432,200,395);
      light.addColorStop(0,'#eb6b91');light.addColorStop(.57,'#ee8a65');light.addColorStop(1,'#932fa435');
      g.fillStyle=light;g.fillRect(0,0,768,256);
      for(let j=0;j<28;j++){
        g.fillStyle='#fff2d82b';g.beginPath();g.arc(23*j,132+116*Math.sin(j*.32),62-j,0,6.29);g.fill();
      }
    }
    g.fillStyle=i%3===1?'#f6dba2':'#fffde9';g.textAlign='center';g.textBaseline='middle';
    g.font='900 119px "Noto Sans CJK TC",sans-serif';g.fillText(labels[i][0],384,103,690);
    g.font='600 31px sans-serif';g.fillText(labels[i][1],384,202,660);
    g.strokeStyle='#faf2cf99';g.lineWidth=4;g.strokeRect(10,10,748,236);
    g.restore();
  }
}
