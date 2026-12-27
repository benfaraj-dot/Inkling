/* All study content. The wording comes from the two slide sets. Edit it here; nothing else needs to change. */

/* Slide images: s = pixel size. c = average colour, shown while the picture loads. lab = labels printed on the slide.
   Each label: t = text, b = boxes to cover [x, y, w, h] in percent, ch = letter that stays visible. */
export const IM = {
  h00:{s:[326,286], c:'#cbc6d8'}, h01:{s:[400,400], c:'#7383c1'}, h02:{s:[402,497], c:'#d590bd'}, h03:{s:[449,338], c:'#e0a3b1'}, h04:{s:[544,367], c:'#e6a9c4'}, h05:{s:[900,719], c:'#e19adb'},
  h06:{s:[400,264], c:'#d0b6c9'}, h07:{s:[325,280], c:'#cda9d2'}, h08:{s:[477,357], c:'#eca1ec'}, h09:{s:[650,503], c:'#da85a6'},
  h10:{s:[353,346], c:'#cd82cf', n:'Layers of the epidermis', set:'Tissues', extra:['Stratum lucidum'], lab:[
    {t:'Stratum corneum', b:[[41.5,2.6,24,6]]}, {t:'Stratum granulosum', b:[[70.5,31,29,5.6]]},
    {t:'Stratum spinosum', b:[[1.8,60.8,26.6,5.8]]}, {t:'Stratum basale', b:[[72,89.4,22.4,5.8]]}]},
  h11:{s:[429,370], c:'#caa0ba'}, h12:{s:[502,303], c:'#caa7c3'}, h13:{s:[566,453], c:'#d5aed0'},
  h14:{s:[409,477], c:'#d9aac0', n:'Transitional epithelium', set:'Tissues', extra:[], lab:[
    {t:'Relaxed urothelium', b:[[31.6,39.6,36.8,7]]}, {t:'Stretched urothelium', b:[[31.6,92.4,39.4,6.6]]}]},
  h15:{s:[402,240], c:'#b7aeb5'},
  h16:{s:[500,207], c:'#ba82b1', n:'Surface epithelium with mucus cells', set:'Tissues', extra:['Cilia','Connective tissue'], lab:[
    {t:'Goblet cells', b:[[33,0,21.6,9.6]]}, {t:'Surface epithelium', b:[[78.6,9.4,19.6,20]]}]},
  h17:{s:[571,289], c:'#9e73a4', n:'Intestinal wall', set:'Glands', extra:["Brunner's glands",'Gastric glands','Sweat glands'], lab:[
    {t:'Crypts of Lieberkühn', b:[[59.3,87.4,40.7,12.6]]}]},
  h18:{s:[663,369], c:'#cdb1c4'}, h19:{s:[317,334], c:'#c194b6'},
  h20:{s:[366,546], c:'#d8a2aa', n:'Wall of the duodenum', set:'Glands', extra:[], lab:[
    {t:'Villi', b:[[16.4,9.8,16,4.8]]}, {t:'Crypts', b:[[59.6,54,19.4,4.8]]},
    {t:'Muscularis mucosae', b:[[69.6,74.2,29.4,7.6]]}, {t:"Brunner's glands", b:[[5.4,87.4,27.2,7.6]]}]},
  h21:{s:[352,290], c:'#caa0a2', n:'Glands in skin', set:'Glands', extra:['Sweat gland','Sebaceous gland'], lab:[
    {t:'Poison gland', b:[[57.4,.6,27,8.4]]}, {t:'Mucous gland', b:[[69,13,30.4,8.2]]}]},
  h22:{s:[410,402], c:'#c5a8b0', n:'Gland beside a hair', set:'Glands', extra:[], lab:[
    {t:'Hair follicle', b:[[1,19.2,26,7.2]]}, {t:'Duct', b:[[60.6,34.4,8.2,4.4]]},
    {t:'Acini', b:[[71.6,64.4,9.4,4.4]]}, {t:'Sebaceous gland', b:[[26.4,91.8,26,4.6]]}]},
  h23:{s:[690,378], c:'#bb7d9f'}, h24:{s:[566,346], c:'#f5dfe8'}, h25:{s:[566,346], c:'#d790bc'}, h26:{s:[566,453], c:'#d3a4c0'},
  h27:{s:[715,397], c:'#e59dd0', hide:[[0,0,100,5.8]]},
  h28:{s:[378,283], c:'#bb6f99'}, h29:{s:[566,346], c:'#e885a7'}, h30:{s:[566,346], c:'#ed5379'}, h31:{s:[668,408], c:'#db9eb5'}, h32:{s:[668,408], c:'#e092b4'}, h33:{s:[566,346], c:'#f9f0f6'},
  h34:{s:[450,360], c:'#d9d5e6'}, h35:{s:[476,346], c:'#af99a3'}, h36:{s:[566,346], c:'#51356d'},
  h37:{s:[450,330], c:'#bbbcc5', n:'Hyaline cartilage', set:'Tissues', extra:['Elastic fibres'], lab:[
    {t:'Cells (chondrocytes)', b:[[66.8,32.6,4.6,7]]}, {t:'Lacunae', b:[[84.6,32,4.6,7]],b2:[[79,67.6,4.6,7]]},
    {t:'Matrix', b:[[83,49.6,12.4,7]],b2:[[52.2,71.6,12.4,7]]}]},
  h38:{s:[566,355], c:'#b5a5b6', n:'Growth plate', set:'Tissues', extra:['White adipose tissue','Tendon'], lab:[
    {t:'Cartilage', ch:'A', b:[[59.4,21,5.4,9]]}, {t:'Bone', ch:'B', b:[[10.6,67.4,5.4,9]]}]},
  h39:{s:[800,526], c:'#968bb2', n:'Elastic cartilage', set:'Tissues', extra:['Osteons','Fat droplets'], lab:[
    {t:'Chondrocytes', ch:'A', b:[[31.4,36,5.4,8.4]]}, {t:'Elastic matrix', ch:'B', b:[[44.8,61.6,5.4,8.4]]}]},
  h40:{s:[450,310], c:'#cab29c'}, h41:{s:[259,194], c:'#ead4e8'}, h42:{s:[612,406], c:'#a6a4c8'}, h43:{s:[669,622], c:'#cdbfdb'}, h44:{s:[360,363], c:'#dcb0b1'}, h45:{s:[350,229], c:'#ddc8dc'}, h46:{s:[550,424], c:'#dbcdd8'},
  s26:{s:[487,326], c:'#d2c5c2'}, s32:{s:[487,326], c:'#222b91'}, s36:{s:[487,326], c:'#ddbad6'}, s40:{s:[448,320], c:'#d7d9d2'},
  s42:{s:[900,378], c:'#db9e8b', n:'Schaeffer-Fulton stain', set:'Staining', extra:['Vegetative cells','Capsules','Flagella'], lab:[
    {t:'Green endospores', b:[[34.6,9.6,26.6,17.4]]}]},
  s43:{s:[142,137], c:'#e5c9cc', hide:[[0,75,100,25]]},
  s44:{s:[481,415], c:'#deb2d5', n:'Capsule stain', set:'Staining', extra:['Endospores'], lab:[
    {t:'Background', b:[[9.4,1,17.4,5.4]]}, {t:'Capsules', b:[[44,1,13,5.4]]}, {t:'Bacteria', b:[[69.4,1,13,5.4]]}]},
  s47:{s:[501,340], c:'#46503c', n:'Dividing cells, immunofluorescence', set:'Staining', extra:[], lab:[
    {t:'Interphase', b:[[1,1.2,15.4,5.8]]}, {t:'Prophase', b:[[35,1.2,14.8,5.8]]}, {t:'Metaphase', b:[[69,1.2,16.4,5.8]]},
    {t:'Anaphase', b:[[1,53.6,15.4,5.8]]}, {t:'Telophase', b:[[35,53.6,15.4,5.8]]}, {t:'Cytokinesis', b:[[69,53.6,17.6,5.8]]}]}
};

export const PARTS = {A:'Epithelium', B:'Glands', C:'Connective', D:'Cells'};
export const ASK = {A:['Which epithelium is this?','epithelium'], B:['Which type of gland is this?','type of gland'],
             C:['Which connective tissue is this?','connective tissue'], D:['Which cell is this?','cell']};

/* Tissues. f = key features, w = where it is found, m = main functions.
   q = which of f, w, m can be asked without being ambiguous. blank = words hidden when f, w or m is quoted.
   no = tissues never offered as a wrong answer, because the clue fits them too. */
export const T = [
 {id:'sq', p:'A', pg:2, n:'Simple squamous epithelium', img:['h00','h01'], q:'fwm', al:['simple squamous','endothelium','mesothelium'],
  f:'A single layer of flat, thin cells with flattened nuclei; the cell borders look like a paving mosaic in surface view.',
  w:'Endothelium (lining of the heart, blood vessels and lymphatics); mesothelium (lining of the pleura, pericardium and peritoneum). Also lung alveoli and renal corpuscles.',
  m:'Allows rapid diffusion and filtration of gases, fluids and solutes; provides a smooth, low-friction surface.'},
 {id:'col', p:'A', pg:2, n:'Simple columnar epithelium', img:['h02'], q:'fw', al:['simple columnar'], no:['goblet'],
  f:'One layer of tall cells with oval nuclei lying near the base; often has microvilli and goblet cells.',
  w:'Lining of the stomach, intestines and gall bladder.',
  m:'Absorption and secretion (including mucus); protection of the lining.'},
 {id:'cub', p:'A', pg:3, n:'Simple cuboidal epithelium', img:['h03','h04'], q:'fw', al:['simple cuboidal'], no:['stcol'],
  f:'One layer of cube-shaped cells with a round, central nucleus; seen as rings of cells in tubules.',
  w:'Kidney tubules; ducts of many glands; secretory portion of salivary glands.',
  m:'Secretion and absorption.'},
 {id:'cil', p:'A', pg:3, n:'Ciliated pseudostratified columnar epithelium', img:['h05'], q:'fwm', al:['ciliated pseudostratified columnar','ciliated pseudostratified','respiratory'],
  blank:['cilia'], f:'All cells touch the basement membrane but nuclei lie at different levels, so it looks layered; cilia on the surface and goblet cells between the cells.',
  w:'Lining of the trachea and upper respiratory tract.',
  m:'Secretes mucus that traps dust and microbes; cilia sweep the mucus upward (mucociliary clearance).'},
 {id:'ncil', p:'A', pg:4, n:'Non-ciliated pseudostratified columnar epithelium', img:['h06'], q:'w', al:['non ciliated pseudostratified columnar','non ciliated pseudostratified'], no:['stcol','trans'],
  f:'Pseudostratified arrangement without cilia.', w:'Male urethra.', m:'Protection, secretion and absorption.'},
 {id:'ster', p:'A', pg:4, n:'Pseudostratified epithelium with stereocilia', img:['h07'], q:'w', al:['pseudostratified with stereocilia','pseudostratified columnar with stereocilia','stereocilia'],
  blank:['stereocilia'], f:'Tall pseudostratified cells whose free surface carries long, branching, non-motile stereocilia (modified microvilli).',
  w:'Epididymis and ductus (vas) deferens of the male reproductive tract.',
  m:'Absorbs fluid and secretes; the stereocilia greatly increase surface area.'},
 {id:'nk', p:'A', pg:5, n:'Non-keratinised stratified squamous epithelium', img:['h08'], q:'fwm', al:['non keratinised stratified squamous','non keratinised'],
  f:'Many layers of cells; the surface cells are flat but still living and nucleated, and the surface stays moist.',
  w:'Mouth, pharynx (parts), oesophagus, vagina and outer cervix, lower anal canal, cornea.',
  m:'Protects moist surfaces against wear and abrasion.'},
 {id:'ker', p:'A', pg:5, n:'Keratinised stratified squamous epithelium', img:['h09'], q:'fwm', al:['keratinised stratified squamous','keratinised'],
  blank:['keratin'], f:'Surface cells are dead, without nuclei, and filled with keratin.', w:'Skin (epidermis).',
  m:'Water-resistant protective barrier against abrasion, water loss, microbes and UV light.'},
 {id:'epi', p:'A', pg:6, n:'Layers of the epidermis', img:['h10'], q:'', al:[], skip:1,
  f:'From deep to superficial: stratum basale, stratum spinosum, stratum granulosum and stratum corneum (plus stratum lucidum in thick skin).',
  w:'Epidermis of the skin.',
  m:'Basale: cell division and renewal. Spinosum: strength through desmosomes. Granulosum: keratin and waterproofing lipid production. Corneum: dead, keratinised protective layer.'},
 {id:'stcub', p:'A', pg:6, n:'Stratified cuboidal epithelium', img:['h11'], q:'fw', al:['stratified cuboidal'], no:['cub','stcol'],
  f:'Two or more layers of cube-shaped cells, usually surrounding a duct lumen.',
  w:'Walls of the large ducts of most exocrine glands, e.g. the ducts of the sweat glands in the skin.',
  m:'Protection and conduction of secretions; limited secretion and absorption.'},
 {id:'stcol', p:'A', pg:7, n:'Stratified columnar epithelium', img:['h12','h13'], q:'fw', al:['stratified columnar'], no:['ncil','trans','cub','stcub'],
  blank:['columnar'], f:'A rare tissue: surface layer of columnar cells over one or more layers of smaller cells.',
  w:'Small areas of the body: ocular conjunctiva, membranous segment of the male urethra, large ducts of salivary glands.', m:'Protection and secretion.'},
 {id:'trans', p:'A', pg:7, n:'Transitional epithelium (urothelium)', img:['h14','h15'], q:'fwm', al:['transitional','urothelium','transitional urothelium'], no:['ncil','stcol'],
  f:'Several layers; the surface (dome) cells change shape from rounded when relaxed to flattened when stretched.',
  w:'Urinary tract: renal calyces and pelvis, ureters, urinary bladder, proximal urethra.',
  m:'Stretches and recoils as the organ fills and empties; forms a barrier against urine.'},
 {id:'goblet', p:'A', pg:8, n:'Goblet cells', img:['h16'], q:'fwm', al:['goblet','goblet cell'], noun:'cell', ask:'Which cells do the two arrows from the left label point to?', pool:['mast','lym','mono','neu','eos'],
  f:'Single mucus-secreting cells scattered among other epithelial cells; pale, swollen apex that stains poorly.',
  w:'Surface epithelium of the respiratory tract and intestines.',
  m:'Secrete mucin, which forms mucus to lubricate and protect the surface (a unicellular exocrine gland).'},

 {id:'tub', p:'B', pg:9, n:'Simple (straight) tubular gland', img:['h17'], q:'wm', al:['simple tubular','simple straight tubular','straight tubular'],
  f:'The gland looks like a straight tube opening directly on the surface.', w:'Crypts of Lieberkühn in the intestinal wall.',
  m:'Secretion of mucus and intestinal fluid; source of new epithelial cells.'},
 {id:'coil', p:'B', pg:9, n:'Simple coiled tubular gland', img:['h18'], q:'wm', al:['simple coiled tubular','simple coiled','coiled tubular'],
  f:'The gland looks like a coiled tube (arrows in the picture).', w:'Sweat glands of the skin (dermis).', m:'Secretion of sweat; heat regulation.'},
 {id:'brt', p:'B', pg:10, n:'Simple branched tubular gland', img:['h19'], q:'fwm', al:['simple branched tubular','branched tubular'], no:['balv'],
  f:'Several tubes join and open through one duct.', w:'Gastric (stomach) glands and the uterine glands.',
  m:'Gastric glands secrete mucus, acid and enzymes for digestion; uterine glands secrete nutrient fluid.'},
 {id:'ctub', p:'B', pg:10, n:'Compound tubular gland', img:['h20'], q:'fwm', al:['compound tubular'], blank:['tubular'],
  f:'A branched duct system draining many tubular secretory portions.', w:"Duodenal (Brunner's) glands.",
  m:'Secrete alkaline mucus that protects the duodenum and neutralises stomach acid.'},
 {id:'alv', p:'B', pg:11, n:'Alveolar / acinar gland', img:['h21'], q:'w', al:['alveolar','acinar','alveolar acinar','simple alveolar'],
  f:'The secretory portion is a flask- or sac-shaped alveolus (acinus).', w:'Gland of the eyelid (as labelled in the original slide).',
  m:'Secretion (mucous, oily or other products depending on the gland).', note:'The picture shows poison and mucous glands in skin, while the text names the gland of the eyelid. Know both.'},
 {id:'balv', p:'B', pg:11, n:'Branched alveolar gland', img:['h22'], q:'fwm', al:['branched alveolar','simple branched alveolar','branched acinar'], no:['brt'],
  f:'Several sac-like secretory units open into a common duct.', w:'Sebaceous gland.',
  m:'Sebaceous glands secrete sebum that lubricates and waterproofs the skin and hair.', note:'The original slide also lists the thyroid here. The thyroid is an endocrine gland built from closed follicles with no duct, so it does not fit this pattern. Ask your instructor before using it in an exam answer.'},
 {id:'cta', p:'B', pg:12, n:'Compound tubulo-alveolar gland', img:['h23'], q:'fwm', al:['compound tubuloalveolar','compound tubulo alveolar','tubuloalveolar'], blank:['tubular and alveolar'],
  f:'A branched duct system with both tubular and alveolar secretory portions.', w:'Salivary glands and mammary glands.',
  m:'Salivary glands secrete saliva for digestion and lubrication; mammary glands secrete milk.'},

 {id:'loose', p:'C', pg:13, n:'Loose (areolar) connective tissue', img:['h24','h25','h26','h27'], cap:['Mesentery with vessels and small lymph nodes','Elastic fibres (dark) among fibroblast nuclei','Spread preparation: fibres crossing in all directions','High power: thin fibres and cell nuclei'], q:'fwm', al:['loose','areolar','loose areolar','loose connective','areolar connective'], blank:['loosely'],
  f:'Thin collagen and elastic fibres scattered loosely in abundant ground substance, with fibroblasts, macrophages and mast cells.',
  w:'Beneath epithelia; around vessels and nerves; mesentery; subcutaneous layer.', no:['wat'],
  m:'Supports and binds tissues; holds tissue fluid; cushions organs; route for nutrient exchange; first-line immune defence.'},
 {id:'ret', p:'C', pg:14, n:'Reticular connective tissue', img:['h28'], cap:['Reticular fibres forming a network'], q:'fwm', al:['reticular','reticular connective'], blank:['reticular'],
  f:'A delicate network of thin reticular fibres (type III collagen) with reticular cells.', w:'Lymph nodes, spleen and bone marrow.',
  m:'Forms the soft supporting framework (stroma) of lymphoid and blood-forming organs.'},
 {id:'reg', p:'C', pg:14, n:'Dense regular connective tissue', img:['h29','h30'], cap:['Wavy parallel bundles beside fat','Tendon, longitudinal section'], q:'fwm', al:['dense regular','dense regular connective'],
  f:'Thick collagen bundles packed in parallel with rows of flattened fibroblasts.', w:'Tendons, ligaments and aponeuroses.',
  m:'Strong resistance to pulling in one direction; attaches muscle to bone and bone to bone.'},
 {id:'irr', p:'C', pg:15, n:'Dense irregular connective tissue', img:['h31'], cap:['Woven collagen bundles with sparse fibroblasts'], q:'fwm', al:['dense irregular','dense irregular connective'],
  f:'Collagen bundles interwoven in many directions with few cells.', w:'Dermis of the skin, organ capsules, submucosa of the digestive tract.',
  m:'Resists tension from many directions; gives toughness to skin and organ capsules.'},
 {id:'ela', p:'C', pg:15, n:'Elastic connective tissue', img:['h32'], cap:['Wavy elastic lamellae in an artery wall'], q:'fwm', al:['elastic connective','elastic tissue'], blank:['elastic'], no:['ecar'],
  f:'Predominantly elastic fibres and lamellae.', w:'Walls of large arteries, ligamenta flava, vocal ligaments.',
  m:'Stretches and recoils, smoothing pressure changes and allowing flexibility.'},
 {id:'wat', p:'C', pg:16, n:'White adipose tissue', img:['h33','h34'], cap:['Large unilocular cells, peripheral nuclei','Unilocular fat with small vessels in the septa'], q:'fwm', al:['white adipose','white fat','unilocular adipose'], no:['loose'],
  f:'Large cells with a single fat droplet that pushes the nucleus to the edge.', w:'Subcutaneous layer, omentum and around organs.',
  m:'Energy storage, heat insulation, cushioning and hormone secretion.'},
 {id:'bat', p:'C', pg:16, n:'Brown adipose tissue', img:['h35'], cap:['Multilocular cells packed with small droplets'], q:'fwm', al:['brown adipose','brown fat','multilocular adipose'],
  f:'Cells with many small fat droplets and numerous mitochondria; round central nucleus.', w:'Neck and shoulders (prominent in infants).',
  m:'Heat production (non-shivering thermogenesis).'},
 {id:'hya', p:'C', pg:17, n:'Hyaline cartilage', img:['h36','h37','h38'], cap:['Chondrocytes in lacunae within a glassy matrix','Labelled: cells (c), lacunae (la) and matrix','Growth plate cartilage (A) next to bone (B)'], q:'fwm', al:['hyaline','hyaline cartilage'],
  f:'Glassy, homogeneous matrix with chondrocytes in lacunae, often in isogenous groups.',
  w:'Trachea and bronchi; articular surfaces of joints; costal cartilage; nose; growth plates.',
  m:'Firm but flexible support; smooth, low-friction joint surface; template for bone growth.'},
 {id:'ecar', p:'C', pg:17, n:'Elastic cartilage', img:['h39'], cap:['Chondrocytes (A) and elastic matrix (B)'], q:'fwm', al:['elastic cartilage'], blank:['elastic'], no:['ela'],
  f:'Chondrocytes in a matrix rich in elastic fibres.', w:'External ear, epiglottis, auditory (Eustachian) tube.', m:'Flexible support that keeps its shape.'},
 {id:'bone', p:'C', pg:18, n:'Compact bone', img:['h40'], cap:['Ground section: an osteon with concentric lamellae'], q:'fwm', al:['compact bone','bone'], blank:['long bones','bone cortex'],
  f:'Osteons (Haversian systems) made of concentric lamellae around a central canal.', w:'Shafts of long bones, bone cortex, skull.',
  m:'Support, protection, leverage for movement and mineral storage.'},

 {id:'eos', p:'D', pg:19, n:'Eosinophil', img:['h41'], cap:['Eosinophil among erythrocytes in a smear'], q:'fm', al:['eosinophil'],
  f:'Bilobed nucleus and large red-orange granules.', w:'Blood vessels and heart; formed in red bone marrow.', m:'Defence against parasites; modulates allergic reactions.'},
 {id:'mono', p:'D', pg:19, n:'Monocyte', img:['h42'], cap:['Monocyte with a kidney-shaped nucleus'], q:'fm', al:['monocyte'], no:['neu'],
  f:'Largest white blood cell with a kidney-shaped nucleus.', w:'Blood vessels and heart; formed in red bone marrow; leaves blood to become macrophages in tissues.', m:'Phagocytosis of microbes and debris; antigen presentation.'},
 {id:'neu', p:'D', pg:20, n:'Neutrophil', img:['h43'], cap:['Neutrophils with multilobed nuclei'], q:'fm', al:['neutrophil'],
  f:'Nucleus with 3 to 5 lobes; fine pale granules.', w:'Blood vessels and heart; formed in red bone marrow.', m:'First responders in infection; phagocytose bacteria.'},
 {id:'bas', p:'D', pg:20, n:'Basophil', img:['h44'], cap:['Basophil with dark granules over the nucleus'], q:'fm', al:['basophil'], noText:['mast'],
  f:'Large dark-blue granules that obscure the nucleus.', w:'Blood vessels and heart; formed in red bone marrow.', m:'Releases histamine and heparin in allergic and inflammatory responses.'},
 {id:'lym', p:'D', pg:21, n:'Lymphocyte', img:['h45'], cap:['Lymphocyte with a round dark nucleus'], q:'fm', al:['lymphocyte'],
  f:'Small cell with a round dark nucleus and thin rim of cytoplasm.', w:'Blood vessels and heart; formed in red bone marrow; lymphoid organs.', m:'Immune responses: B cells make antibodies, T cells provide cell-mediated immunity.'},
 {id:'mast', p:'D', pg:21, n:'Mast cell', img:['h46'], cap:['Skin mast cells with dark granules'], q:'fwm', al:['mast cell','mast'], noText:['bas'],
  f:'Large connective-tissue cell filled with dark granules.', w:'Dermis of the skin; around small blood vessels; lining layer of gut and airways.', m:'Release histamine and other mediators in inflammation and allergy.'}
];

/* Extra text questions on the epidermis layers */
export const LAYERS = [['Cell division and renewal.','Stratum basale'],['Strength through desmosomes.','Stratum spinosum'],
  ['Keratin and waterproofing lipid production.','Stratum granulosum'],['Dead, keratinised protective layer.','Stratum corneum'],
  ['The extra layer found only in thick skin.','Stratum lucidum']];

/* Look alikes: [first, second, how to tell them apart]. First and second are ids from T or STAINS. */
export const PAIRS = [
 ['cil','ster','Look at the free surface. Short cilia with goblet cells between the cells means trachea. Long, branching stereocilia and no goblet cells means epididymis or vas deferens.'],
 ['ncil','cil','Both have nuclei at different levels. Cilia and goblet cells on top means the airway type. A bare surface means the male urethra type.'],
 ['nk','ker','Look at the top layer. Flat cells that still have nuclei: non-keratinised. A band of dead, pink to orange keratin with no nuclei: keratinised.'],
 ['cub','stcub','Count the layers around the lumen. One ring of cube-shaped cells: simple. Two or more rings: stratified.'],
 ['cub','col','Compare height with width. Cubes with a round central nucleus: cuboidal. Tall cells with oval nuclei near the base: columnar.'],
 ['stcol','cil','Stratified: columnar cells sit on top of a separate layer of smaller cells. Pseudostratified: every cell touches the basement membrane, and there are cilia on top.'],
 ['trans','nk','Look at the surface cells. Rounded, dome shaped cells: transitional. Flat cells: stratified squamous.'],
 ['tub','coil','Straight tubes running side by side: simple tubular. Small round clusters of cut tube in the dermis: coiled.'],
 ['brt','ctub','Several tubes sharing one duct: simple branched. A branched duct system, here deep in the duodenal wall: compound.'],
 ['alv','balv','One round sac on its own: alveolar. Several sacs opening into one common duct beside a hair: branched alveolar.'],
 ['reg','irr','Collagen bundles all running the same way with rows of flat nuclei: regular. Bundles woven in every direction: irregular.'],
 ['loose','ret','Thin fibres spread far apart with a lot of open ground substance: loose. A tight network of fine type III fibres with reticular cells: reticular.'],
 ['reg','ela','Straight or gently wavy parallel bundles: dense regular. Sharply folded lamellae in an artery wall beside the lumen: elastic.'],
 ['wat','bat','One big empty droplet with the nucleus pushed to the edge: white. Many small droplets in each cell with a central nucleus: brown.'],
 ['hya','ecar','A smooth glassy matrix with no visible fibres: hyaline. A matrix full of dark elastic fibres between the chondrocytes: elastic.'],
 ['neu','eos','Three to five lobes and fine pale granules: neutrophil. Two lobes and large red-orange granules: eosinophil.'],
 ['bas','mast','Granules so dense they hide the nucleus, among red cells in a smear: basophil. A large tissue cell full of granules, seen in skin: mast cell.'],
 ['mono','lym','Largest white cell with a kidney-shaped nucleus: monocyte. Small cell with a round dark nucleus and a thin rim of cytoplasm: lymphocyte.'],
 ['gram','zn','Purple and pink clusters on a pale ground: Gram. Red rods on a blue ground: acid fast.'],
 ['spore','caps','Green ovals inside red cells: endospores. Dark cells inside clear halos on a coloured ground: capsules.']
];

export const DYE = {cv:'#5a2d8c', saf:'#d8436a', mal:'#2b8f6d', mb:'#2b62b8', cf:'#c02348', hem:'#46369c', eo:'#ea7ba0', dapi:'#2f6bff', ind:'#2a2a2e'};

/* Staining plates. rows: [label, text, colour] */
export const STAINS = [
 {id:'why', set:'Principles', n:'Why slides are stained', img:[], pg:2, rows:[
  ['Contrast refinement',"Unstained transparent cells match water's refractive index. Chromophores accentuate cellular boundaries."],
  ['Structural differentiation','Selective dye affinity isolates peptidoglycan, lipids, nucleic acids and specialized organelles.'],
  ['Diagnostic taxonomy','Enables rapid clinical triage of pathogens prior to full microbiological culturing.'],
  ['Speed','Under 15 minutes on average to classify a pathogen by direct microscopy staining.']]},
 {id:'cat', set:'Principles', n:'Cationic (basic) dyes', img:[], pg:3, rows:[
  ['Charge','Positively charged chromophore.'],['Target','Negatively charged nucleic acids and cell walls.'],
  ['Reagents','Crystal Violet, Methylene Blue, Safranin.','cv'],['Outcome','Stains internal structures directly.']]},
 {id:'ani', set:'Principles', n:'Anionic (acidic) dyes', img:[], pg:3, rows:[
  ['Charge','Negatively charged chromophore.'],['Target','Repelled by cell walls; colors the background.'],
  ['Reagents','Nigrosin, India Ink, Eosin.','ind'],['Outcome','Clear cell outlines against a dark field.']]},
 {id:'lip', set:'Principles', n:'Neutral and lipid dyes', img:[], pg:3, rows:[
  ['Charge','Uncharged or hydrophobic compounds.'],['Target','Intracellular lipid inclusions and granules.'],
  ['Reagents','Sudan Black B, Nile Red, Wright-Giemsa.','ind'],['Outcome','Selective lipid granule visualization.']],
  note:'Wright-Giemsa is listed here on the slide. Most textbooks describe it as a mix of a basic and an acidic dye used for blood films, not a lipid dye. Learn the slide grouping for the exam, and know the difference.'},
 {id:'smear', set:'Principles', n:'The smear workflow', img:[], pg:4, rows:[
  ['Smear preparation','Thin bacterial suspension spread evenly across the glass slide.'],
  ['Heat fixation','Gentle thermal pass to coagulate proteins and adhere cells.'],
  ['Reagent application','Sequential primary dye, mordant and counterstain exposure.'],
  ['Rinse and observe','Distilled water wash, blot dry, and 100x oil immersion optics.']]},
 {id:'gram', set:'Differential', n:'Gram stain', img:['s26'], pg:5, al:['gram'], rows:[
  ['Gram positive','Purple. Thick multi-layered peptidoglycan retains the Crystal Violet-Iodine complex during the alcohol rinse.','cv'],
  ['Gram negative','Pink or red. Outer LPS membrane dissolves under alcohol; the thin peptidoglycan layer accepts the Safranin counterstain.','saf'],
  ['Key step','Alcohol decolorization timing is critical to prevent false results.']]},
 {id:'zn', set:'Differential', n:'Acid-fast stain (Ziehl-Neelsen)', img:['s32'], pg:6, al:['acid fast','ziehl neelsen','acid fast ziehl neelsen'], rows:[
  ['Made for','Mycobacterium species, whose waxy, lipid-rich mycolic acid walls block standard water-soluble dyes.'],
  ['Primary stain','Carbolfuchsine (heat-assisted lipid binding).','cf'],
  ['Decolorizer','Acid-alcohol (only acid-fast bacteria keep the dye).'],
  ['Counterstain','Methylene Blue (stains the non-acid-fast background).','mb']]},
 {id:'he', set:'Tissue', n:'Hematoxylin and eosin (H&E)', img:['s36'], pg:7, al:['h e','he','hematoxylin and eosin','hematoxylin eosin','haematoxylin and eosin'], rows:[
  ['Hematoxylin','Basic dye requiring an aluminum mordant. Binds nucleic acids (DNA/RNA), staining nuclei deep blue-violet.','hem'],
  ['Eosin','Acidic counterstain. Binds intracellular proteins, collagen and RBCs, staining them shades of pink.','eo']]},
 {id:'spore', set:'Structures', n:'Endospore stain (Schaeffer-Fulton)', img:['s42','s40'], pg:8, al:['endospore','schaeffer fulton','spore'], rows:[
  ['Spores','Steam forces Malachite Green into the resistant spore coats. Spores end up green.','mal'],
  ['Vegetative cells','Safranin counterstains them red.','saf'],
  ['Order','Steam with Malachite Green, rinse with water, counterstain with Safranin, observe.']]},
 {id:'caps', set:'Structures', n:'Capsule stain (negative relief)', img:['s44'], pg:8, al:['capsule','capsule negative','negative relief'], rows:[
  ['Method','Combines an acidic background dye with a basic cell stain.','eo'],
  ['Result','Uncharged polysaccharide capsules appear as clear halos.']]},
 {id:'flag', set:'Structures', n:'Flagella stain (Leifson)', img:['s43'], pg:8, al:['flagella','leifson','flagellum'], rows:[
  ['Method','Mordants precipitate tannic acid around ultra-thin bacterial flagella.'],
  ['Result','The coating builds enough thickness for the flagella to be seen.']]},
 {id:'fluo', set:'Fluorescence', n:'Immunofluorescence', img:['s47'], pg:10, al:['immunofluorescence','fluorescence','fluorophore'], rows:[
  ['Principle','Fluorescent molecules absorb short wavelength light (UV/blue) and emit longer wavelength visible light.'],
  ['DAPI / Hoechst','Selective binding in the minor groove of AT-rich DNA. Blue emission near 460 nm.','dapi'],
  ['Antibodies','Conjugated secondary antibodies target custom antigens.']]}
];

/* Staining questions: [id, plate, question, right answer, wrong answers] */
export const SQ = [
 ['s1','why','Why are unstained cells so hard to see?',"They match water's refractive index",['They are too small for any lens','They absorb all visible light','They move out of the field']],
 ['s2','why','On average, how long does direct staining take to classify a pathogen?','Under 15 minutes',['About 2 hours','About 24 hours','2 to 3 days']],
 ['s3','cat','What charge does the chromophore of a basic dye carry?','Positive',['Negative','No charge','It alternates']],
 ['s4','cat','What do basic dyes bind?','Negatively charged nucleic acids and cell walls',['Uncharged capsules','Lipid droplets','Only the background']],
 ['s5','cat','Which set contains only basic dyes?','Crystal Violet, Methylene Blue, Safranin',['Nigrosin, India Ink, Eosin','Sudan Black B, Nile Red, Wright-Giemsa','Eosin, Safranin, Nile Red']],
 ['s6','cat','What is the outcome of a basic dye?','It stains internal structures directly',['It leaves clear outlines on a dark field','It shows only lipid granules','It makes the cell fluoresce']],
 ['s7','ani','Which set contains only acidic dyes?','Nigrosin, India Ink, Eosin',['Crystal Violet, Methylene Blue, Safranin','Sudan Black B, Nile Red, Wright-Giemsa','Malachite Green, Safranin, Eosin']],
 ['s8','ani','Why does an acidic dye color the background of a bacterial smear?','The cell wall repels it',['It is too large to spread','It dissolves the cells','It binds the cell DNA']],
 ['s9','ani','What do cells look like after an acidic background dye?','Clear outlines against a dark field',['Purple cells on a pale field','Red cells on a blue field','Blue nuclei in pink cells']],
 ['s10','lip','What do neutral and lipid dyes target?','Intracellular lipid inclusions and granules',['Nucleic acids','The capsule','Flagella']],
 ['s11','lip','On the slide, which reagent is grouped with Sudan Black B and Nile Red?','Wright-Giemsa',['Eosin','Safranin','Nigrosin']],
 ['s12','smear','What does heat fixation do?','Coagulates proteins and sticks the cells to the slide',['Washes away extra dye','Dissolves the outer membrane','Adds the mordant']],
 ['s13','smear','Which optics are used at the end of the smear workflow?','100x oil immersion',['4x scanning lens','10x dry lens','Electron beam']],
 ['s14','gram','What color are Gram positive bacteria at the end?','Purple',['Pink or red','Green','Blue']],
 ['s15','gram','What color are Gram negative bacteria at the end?','Pink or red',['Purple','Green','Clear']],
 ['s16','gram','Why do Gram positive cells keep the first dye?','Their thick peptidoglycan holds the Crystal Violet-Iodine complex',['Their LPS membrane blocks the alcohol','Their mycolic acid repels water','Their capsule traps the Safranin']],
 ['s17','gram','What happens to the Gram negative outer membrane in the alcohol rinse?','It dissolves',['It thickens','It turns purple','It binds iodine']],
 ['s18','gram','Which counterstain is used in the Gram stain?','Safranin',['Methylene Blue','Eosin','Malachite Green']],
 ['s19','gram','Which step must be timed carefully to avoid false Gram results?','Alcohol decolorization',['Heat fixation','Adding Safranin','The final water rinse']],
 ['s20','zn','Which bacteria was the acid-fast stain designed for?','Mycobacterium',['Staphylococcus','Escherichia','Bacillus']],
 ['s21','zn','What keeps ordinary water-soluble dyes out of acid-fast cells?','Mycolic acid in the wall',['Thick peptidoglycan','A polysaccharide capsule','A spore coat']],
 ['s22','zn','What is the primary stain in Ziehl-Neelsen?','Carbolfuchsine',['Crystal Violet','Malachite Green','Hematoxylin']],
 ['s23','zn','What is the decolorizer in Ziehl-Neelsen?','Acid-alcohol',['Distilled water','Iodine','Tannic acid']],
 ['s24','zn','What is the counterstain in Ziehl-Neelsen?','Methylene Blue',['Safranin','Eosin','Nigrosin']],
 ['s25','he','What color does hematoxylin give nuclei?','Deep blue-violet',['Pink','Green','Black']],
 ['s26','he','What does eosin stain?','Proteins, collagen and red blood cells',['DNA and RNA','Lipid droplets','Spore coats']],
 ['s27','he','Which mordant does hematoxylin need?','Aluminum',['Iodine','Tannic acid','Heat']],
 ['s28','he','Which pairing is right?','Hematoxylin is basic, eosin is acidic',['Hematoxylin is acidic, eosin is basic','Both are basic','Both are acidic']],
 ['s29','spore','Which dye ends up inside endospores?','Malachite Green',['Safranin','Carbolfuchsine','Crystal Violet']],
 ['s30','spore','What drives the dye into the spore coat?','Steam',['Alcohol','Iodine','Acid']],
 ['s31','spore','What color are vegetative cells in the Schaeffer-Fulton stain?','Red',['Green','Purple','Blue']],
 ['s32','caps','How do capsules look in a capsule stain?','Clear halos',['Dark rods','Green ovals','Pink threads']],
 ['s33','caps','Why do capsules not take up the dye?','They are uncharged polysaccharide',['They are waxy lipid','They are too thin','They are made of DNA']],
 ['s34','flag','What builds up around flagella so they can be seen?','Tannic acid',['Iodine','Aluminum','Lipid']],
 ['s35','fluo','What do fluorescent molecules do?','Absorb short wavelengths and emit longer ones',['Absorb long wavelengths and emit shorter ones','Reflect all visible light','Absorb light and emit none']],
 ['s36','fluo','Where do DAPI and Hoechst bind?','The minor groove of AT-rich DNA',['GC-rich RNA','The cell wall','Collagen fibres']],
 ['s37','fluo','What color does DAPI emit?','Blue, near 460 nm',['Green, near 520 nm','Red, near 620 nm','Yellow, near 580 nm']],
 ['s38','fluo','In the slides, what carries the fluorescent tag to a chosen antigen?','A conjugated secondary antibody',['Malachite Green','A mordant','An acidic dye']]
];

/* Things to put in order */
export const ORDER = [
 {id:'smear', set:'Staining', n:'The smear workflow', s:['Smear preparation','Heat fixation','Reagent application','Rinse and observe'], x:'Spread, fix, stain, rinse.'},
 {id:'reag', set:'Staining', n:'Reagents in a staining run', s:['Primary dye','Mordant','Counterstain'], x:'The counterstain always comes last.'},
 {id:'gram', set:'Staining', n:'Gram stain', s:['Crystal Violet','Iodine','Alcohol rinse','Safranin'], x:'Crystal Violet and iodine form a complex, alcohol strips it from Gram negative cells, Safranin colors what was stripped.'},
 {id:'zn', set:'Staining', n:'Acid-fast stain', s:['Carbolfuchsine with heat','Acid-alcohol','Methylene Blue'], x:'Primary stain, decolorizer, counterstain.'},
 {id:'spore', set:'Staining', n:'Endospore stain', s:['Steam with Malachite Green','Rinse with water','Counterstain with Safranin','Observe under the microscope'], x:'Green goes in with steam, water clears the rest, red colors the vegetative cells.'},
 {id:'epi', set:'Tissues', n:'Epidermis, deep to superficial', s:['Stratum basale','Stratum spinosum','Stratum granulosum','Stratum lucidum (thick skin)','Stratum corneum'], x:'Cells are born in the basale and end up dead in the corneum.'},
 {id:'mit', set:'Tissues', n:'The cell cycle images', s:['Interphase','Prophase','Metaphase','Anaphase','Telophase','Cytokinesis'], x:'Panels (a) to (f) on the immunofluorescence slide.'}
];
