export const halls=[
{id:"H1",name:"Innovation Hall",level:"Ground",floor:"G",theme:"Startups · AI · Emerging technology",color:"#dceafe",stands:["A01","A02","A03","A04","A05","A06","A07","A08"]},
{id:"H2",name:"Enterprise Arena",level:"Level 1",floor:"1",theme:"Enterprise · Cloud · Cybersecurity",color:"#e4e9f7",stands:["B01","B02","B03","B04","B05","B06","B07","B08"]},
{id:"H3",name:"Future Lab",level:"Level 2",floor:"2",theme:"Robotics · Mobility · Research",color:"#e3f0ec",stands:["C01","C02","C03","C04","C05","C06"]},
{id:"H4",name:"Global Forum",level:"Level 3",floor:"3",theme:"Keynotes · Panels · Networking",color:"#f5eadb",stands:["F01","F02","F03","F04"]}
];
export const exhibitors=[
{id:"A01",name:"NavAIgator",category:"Smart spaces",hall:"H1",floor:"G",booth:"A01",tag:"Featured innovation",desc:"Organisation-aware indoor navigation and intelligent venue experiences.",products:["Multi-floor wayfinding","Venue assistant","Context-aware discovery"],x:20,y:27},
{id:"A02",name:"Synapse Robotics",category:"Robotics",hall:"H1",floor:"G",booth:"A02",desc:"Collaborative robotics for next-generation workspaces.",products:["Autonomous systems","Robotic arms"],x:40,y:27},
{id:"A03",name:"GreenGrid Energy",category:"Clean technology",hall:"H1",floor:"G",booth:"A03",desc:"Smarter energy monitoring and renewable infrastructure.",products:["Energy analytics","Microgrids"],x:60,y:27},
{id:"A04",name:"MedOrbit",category:"Health technology",hall:"H1",floor:"G",booth:"A04",desc:"Connected care tools for accessible health services.",products:["Remote monitoring","Care coordination"],x:80,y:27},
{id:"A05",name:"PixelForge",category:"Design & media",hall:"H1",floor:"G",booth:"A05",desc:"Immersive experiences and real-time visual production.",products:["Spatial media","Interactive displays"],x:20,y:72},
{id:"A06",name:"AgriPulse",category:"Agri technology",hall:"H1",floor:"G",booth:"A06",desc:"Precision agriculture and farm intelligence.",products:["Crop insights","IoT sensing"],x:40,y:72},
{id:"A07",name:"FinNova",category:"Fintech",hall:"H1",floor:"G",booth:"A07",desc:"Secure digital financial experiences.",products:["Digital identity","Payment infrastructure"],x:60,y:72},
{id:"A08",name:"AeroNext",category:"Mobility",hall:"H1",floor:"G",booth:"A08",desc:"New approaches to urban and aerial mobility.",products:["Fleet intelligence","Autonomy"],x:80,y:72},
{id:"B01",name:"CloudHarbor",category:"Cloud",hall:"H2",floor:"1",booth:"B01",desc:"Cloud-native platforms for resilient enterprises.",products:["Cloud operations","Migration"],x:20,y:27},
{id:"B02",name:"ShieldStack",category:"Cybersecurity",hall:"H2",floor:"1",booth:"B02",desc:"Identity-first security and threat response.",products:["Zero trust","Threat intelligence"],x:40,y:27},
{id:"B03",name:"DataWeave",category:"AI & data",hall:"H2",floor:"1",booth:"B03",desc:"Data platforms that make enterprise AI practical.",products:["Data fabric","AI pipelines"],x:60,y:27},
{id:"B04",name:"NexGen Systems",category:"Enterprise IT",hall:"H2",floor:"1",booth:"B04",desc:"Modern enterprise applications and integration.",products:["Workflow automation","Integration"],x:80,y:27},
{id:"B05",name:"QuantumLeaf",category:"Research",hall:"H2",floor:"1",booth:"B05",desc:"Applied research for next-generation computing.",products:["Research systems","Simulation"],x:20,y:72},
{id:"B06",name:"Orbit Telecom",category:"Connectivity",hall:"H2",floor:"1",booth:"B06",desc:"Reliable connectivity for connected environments.",products:["Private networks","IoT connectivity"],x:40,y:72},
{id:"B07",name:"BrightWorks",category:"Workplace",hall:"H2",floor:"1",booth:"B07",desc:"Digital tools for productive workplaces.",products:["Workplace systems","Collaboration"],x:60,y:72},
{id:"B08",name:"TerraBuild",category:"Infrastructure",hall:"H2",floor:"1",booth:"B08",desc:"Sustainable infrastructure and smart construction.",products:["Building intelligence","Materials"],x:80,y:72},
{id:"C01",name:"RoboMotion",category:"Robotics",hall:"H3",floor:"2",booth:"C01",desc:"Autonomous movement and intelligent machines.",products:["Mobile robotics","Navigation"],x:25,y:30},
{id:"C02",name:"VoltWay",category:"Electric mobility",hall:"H3",floor:"2",booth:"C02",desc:"Charging ecosystems and electric mobility.",products:["Charging","Battery analytics"],x:50,y:30},
{id:"C03",name:"BioCircuit",category:"Biotechnology",hall:"H3",floor:"2",booth:"C03",desc:"Bioengineering for tomorrow's challenges.",products:["Bio sensors","Lab automation"],x:75,y:30},
{id:"C04",name:"AquaSense",category:"Climate tech",hall:"H3",floor:"2",booth:"C04",desc:"Water intelligence and climate resilience.",products:["Water analytics","Sensors"],x:25,y:72},
{id:"C05",name:"SkyFoundry",category:"Aerospace",hall:"H3",floor:"2",booth:"C05",desc:"Engineering ideas for aerospace applications.",products:["Flight systems","Materials"],x:50,y:72},
{id:"C06",name:"DeepField",category:"Research",hall:"H3",floor:"2",booth:"C06",desc:"Research tools for complex environments.",products:["Field robotics","Simulation"],x:75,y:72}
];
export const sessions=[
{id:"s1",time:"09:30 AM",end:"10:15 AM",title:"Building the next intelligent economy",speaker:"Dr. Kavya Menon",role:"Technology & Innovation Council",hall:"Global Forum · F01",floor:"3",type:"Keynote"},
{id:"s2",time:"10:30 AM",end:"11:15 AM",title:"AI beyond the pilot: scaling real-world systems",speaker:"Rahul Varma",role:"Enterprise AI Forum",hall:"Global Forum · F02",floor:"3",type:"Panel"},
{id:"s3",time:"11:30 AM",end:"12:15 PM",title:"Designing safer connected spaces",speaker:"Meera Iyer",role:"NavAIgator",hall:"Global Forum · F03",floor:"3",type:"Talk"},
{id:"s4",time:"01:00 PM",end:"01:45 PM",title:"Robotics in the real world",speaker:"Arvind Rao",role:"Future Mobility Lab",hall:"Global Forum · F01",floor:"3",type:"Panel"},
{id:"s5",time:"02:00 PM",end:"02:45 PM",title:"Climate innovation and resilient cities",speaker:"Sara Thomas",role:"Green Futures Network",hall:"Global Forum · F02",floor:"3",type:"Talk"},
{id:"s6",time:"03:15 PM",end:"04:00 PM",title:"From prototype to product",speaker:"Ananya Rao",role:"Startup Founders Circle",hall:"Global Forum · F04",floor:"3",type:"Workshop"}
];
export const facilities=[
{id:"entrance",name:"Main entrance",floor:"G",x:50,y:90,type:"Entry",code:"G-ENT"},
{id:"registration",name:"Registration & badges",floor:"G",x:50,y:80,type:"Service",code:"G-REG"},
{id:"helpdesk",name:"Information & help desk",floor:"G",x:50,y:15,type:"Service",code:"G-INFO"},
{id:"food",name:"Food court",floor:"1",x:50,y:90,type:"Dining",code:"1-FC"},
{id:"press",name:"Media lounge",floor:"1",x:88,y:50,type:"Facility",code:"1-MED"},
{id:"firstaid",name:"First aid",floor:"2",x:88,y:50,type:"Safety",code:"2-FA"},
{id:"prayer",name:"Quiet room",floor:"2",x:50,y:90,type:"Facility",code:"2-QR"},
{id:"network",name:"Networking lounge",floor:"3",x:50,y:90,type:"Facility",code:"3-NET"}
];