import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert, Image, KeyboardAvoidingView, Modal, Platform, Pressable,
  SafeAreaView, ScrollView, StatusBar, StyleSheet, Switch, Text,
  TextInput, View, FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// UniWear React Native conversion.
// Catalog, cart, profile, preferences and demo orders are local-only.
// No Supabase client, credentials, requests, or remote order writes are used.

const REPO = 'https://raw.githubusercontent.com/0xchrmld/uniwear/design/minimal-refinement/';
const productImage = (file) => REPO + 'assets/products/' + file;
const sourceImage = (n) => REPO + 'assets/original_photos/IMG_0' + n + '.jpg';
const brandIcon = REPO + 'assets/brand/uniwear_icon.png';
const brandLogo = REPO + 'assets/brand/uniwear_logo_full.png';
const campusPhoto = 'https://upload.wikimedia.org/wikipedia/commons/3/31/NEU_Main_Campus%2C_Central_Avenue%2C_New_Era%2C_Quezon_City.jpg';

const C = {
  blue: '#1554E8', deep: '#103DB5', rose: '#E85D78',
  page: '#F7F9FF', warm: '#EDF2FF', white: '#FFFFFF',
  ink: '#1D2433', muted: '#68738A', line: '#E1E7F2',
};
const DARK = {
  blue: '#9DBBFF', deep: '#9DBBFF', rose: '#FFA6B7',
  page: '#191D27', warm: '#292F3D', white: '#242A37',
  ink: '#F1F4FC', muted: '#ADB7CC', line: '#3B455B',
};

const PRODUCTS = [
  { id:'shs-f-vest', name:'Female SHS Vest', section:'Senior High', group:'Female', image:'female_shs_vest.png', description:'Gray sailor-style SHS vest. The reference photo includes its blouse and necktie.', prices:{XS:360,S:360,M:410,L:410,XL:460,'2XL':460,'3XL':460,'4XL':510}, sources:[536], needsVerification:false },
  { id:'shs-m-vest', name:'Male SHS Vest', section:'Senior High', group:'Male', image:'male_shs_vest.png', description:'Dark gray SHS vest, photographed together with a shirt and maroon necktie.', prices:{XS:380,S:380,M:430,L:430,XL:480,'2XL':480,'3XL':480,'4XL':530}, sources:[530], needsVerification:false },
  { id:'hs-blouse', name:'H.S. Blouse', section:'Senior High', group:'Female', image:'hs_blouse.png', description:'White short-sleeved blouse with dark piping. Confirm the level-specific style before real sales.', prices:{XS:365,S:375,M:385,L:395,XL:405,'2XL':415,'3XL':415,'4XL':435}, sources:[532], needsVerification:true },
  { id:'neu-skirt', name:'NEU Skirt', section:'Senior High', group:'Female', image:'neu_skirt.png', description:'Gray pleated skirt with a woven crest pattern. Uses numbered sizes.', prices:{'#24':360,'#26':380,'#28':400,'#30':420,'#32':440,'#34':460}, sources:[538], needsVerification:true },
  { id:'neu-pants', name:'NEU Pants', section:'Senior High', group:'Male', image:'neu_pants.png', description:'Dark gray straight-leg uniform pants; choose the numbered waist size.', prices:{'#26':360,'#28':390,'#30':420,'#32':450,'#34':480,'#36':510,'#38':540,'#40':570,'#42':600}, sources:[528], needsVerification:false },
  { id:'female-tie', name:'Female Necktie', section:'Senior High', group:'Accessories', image:'female_necktie_illustration.png', description:'One-size necktie listed on the SHS price sheet. The product image is illustrative; the actual tie can be seen with the vest in reference photos.', prices:{'One Size':75}, sources:[536], illustration:true },
  { id:'junior-tie', name:'Junior Necktie', section:'Senior High', group:'Accessories', image:'junior_necktie_illustration.png', description:'One-size junior necktie. Illustration only; confirm the exact style and grade eligibility with the counter.', prices:{'One Size':50}, sources:[530], illustration:true, needsVerification:true },
  { id:'college-polo', name:'College Polo', section:'College', group:'Male', image:'college_polo.png', description:'White short-sleeved button-up uniform shirt with a dark-trimmed chest pocket.', prices:{XS:370,S:380,M:390,L:400,XL:410,'2XL':420,'3XL':430}, sources:[527], },
  { id:'college-pants', name:'College Pants', section:'College', group:'Male', image:'neu_pants.png', description:'Numbered-size gray uniform pants. The SHS/College photograph match needs supplier confirmation.', prices:{'#26':360,'#28':390,'#30':420,'#32':450,'#34':480,'#36':510,'#38':540,'#40':570,'#42':600}, sources:[528], needsVerification:true },
  { id:'college-skirt', name:'College Skirt', section:'College', group:'Female', image:'college_skirt.png', description:'Gray skirt with structured front details. Confirm exact uniform level before real sales.', prices:{XS:285,S:295,M:305,L:315,XL:335,'2XL':345,'3XL':355,'4XL':365}, sources:[534], needsVerification:true },
  { id:'integrated-pe-shirt', name:'Integrated P.E. Shirt', section:'Integrated', group:'P.E.', image:'pe_shirt.png', description:'White round-neck New Era University Integrated School P.E. shirt. Price was not visible, so ordering is disabled.', prices:{}, sources:[539], },
  { id:'integrated-pe-pants', name:'Integrated P.E. Pants', section:'Integrated', group:'P.E.', image:'pe_pants.png', description:'Gray drawstring P.E. pants with Integrated School text. Price was not visible, so ordering is disabled.', prices:{}, sources:[540], },
];
const PHOTO_IDS = Array.from({length:18}, (_,i)=>527+i);
const LEVELS = ['All','Senior High','College','Integrated'];
const GROUPS = ['All','Male','Female','Accessories','P.E.'];
const ORDER_STEPS = ['Pending','Confirmed','Preparing','Ready for Pickup','Completed'];
const money = (n) => '₱' + Number(n || 0).toLocaleString('en-PH');
let ACTIVE_THEME = C;

function AppText({children, style, muted=false, bold=false, color}) {
  return <Text style={[{color: color || (muted ? ACTIVE_THEME.muted : ACTIVE_THEME.ink)}, bold && {fontWeight:'800'}, style]}>{children}</Text>;
}
function Button({title, onPress, secondary=false, disabled=false, style}) {
  return <Pressable disabled={disabled} onPress={onPress} style={[styles.button, secondary && styles.buttonSecondary, disabled && {opacity:.45}, style]}>
    <Text style={[styles.buttonText, secondary && {color:C.blue}]}>{title}</Text>
  </Pressable>;
}
function Brand({size=34}) {
  return <View style={{flexDirection:'row',alignItems:'center',gap:9}}>
    <Image source={{uri:brandIcon}} style={{width:size,height:size,borderRadius:size*.23}} />
    <AppText style={{fontSize:25,fontWeight:'900',letterSpacing:-.8}}>UniWear<Text style={{color:C.rose}}>.</Text></AppText>
  </View>;
}
function ProductImage({item, height=145, radius=15, background=C.warm}) {
  const [failed,setFailed] = useState(false);
  return <View style={{height,backgroundColor:background,borderRadius:radius,overflow:'hidden',alignItems:'center',justifyContent:'center'}}>
    {!failed ? <Image source={{uri:productImage(item.image)}} resizeMode="contain" onError={()=>setFailed(true)} style={{width:'100%',height:'100%'}} /> :
      <AppText style={{fontSize:38}}>🖼️</AppText>}
    {item.illustration ? <View style={styles.illustrationTag}><Text style={styles.illustrationText}>ILLUSTRATION</Text></View> : null}
  </View>;
}
function Header({title, subtitle, right}) {
  return <View style={styles.pageHeader}><View style={{flex:1}}>
    <AppText style={styles.pageTitle}>{title}</AppText>
    {subtitle ? <AppText muted style={styles.pageSubtitle}>{subtitle}</AppText> : null}
  </View>{right}</View>;
}
function ProductCard({item,onPress,theme=C}) {
  const vals=Object.values(item.prices);
  const price=vals.length ? Math.min(...vals) : null;
  return <Pressable onPress={onPress} style={styles.productCard}>
    <ProductImage item={item} height={142} radius={12}/>
    <AppText bold style={{fontSize:13,marginTop:10}}>{item.name}</AppText>
    <AppText muted style={{fontSize:11,marginTop:3}}>{item.section} · {item.group}</AppText>
    <AppText color={C.blue} bold style={{fontSize:12,marginTop:6}}>{price===null?'Price to confirm':'From '+money(price)}</AppText>
  </Pressable>;
}
function Empty({icon='🛍️',title,detail,action,onAction}) {
  return <View style={styles.empty}><Text style={{fontSize:58}}>{icon}</Text>
    <AppText bold style={{fontSize:20,marginTop:13}}>{title}</AppText>
    <AppText muted style={{fontSize:12,lineHeight:19,textAlign:'center',marginTop:7,marginBottom:18}}>{detail}</AppText>
    {action ? <Button title={action} onPress={onAction} style={{minWidth:190}}/> : null}
  </View>;
}

export default function App() {
  const [ready,setReady]=useState(false);
  const [screen,setScreen]=useState('intro');
  const [tab,setTab]=useState('Home');
  const [dark,setDark]=useState(false);
  const [seenIntro,setSeenIntro]=useState(false);
  const [profile,setProfile]=useState(null);
  const [accounts,setAccounts]=useState([]);
  const [cart,setCart]=useState([]);
  const [orders,setOrders]=useState([]);
  const [isAdmin,setIsAdmin]=useState(false);
  const [level,setLevel]=useState('All');
  const [group,setGroup]=useState('All');
  const [search,setSearch]=useState('');
  const [selected,setSelected]=useState(null);
  const [size,setSize]=useState('');
  const [qty,setQty]=useState(1);
  const [photoIds,setPhotoIds]=useState(PHOTO_IDS);
  const [photoIndex,setPhotoIndex]=useState(0);
  const [showPhotoCredit,setShowPhotoCredit]=useState(false);
  const [authMode,setAuthMode]=useState('signin');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [fullName,setFullName]=useState('');
  const [studentNumber,setStudentNumber]=useState('');
  const [showPassword,setShowPassword]=useState(false);
  const [adminFilter,setAdminFilter]=useState('All');

  const T = dark ? DARK : C;
  ACTIVE_THEME = T;
  const totalQty=cart.reduce((s,x)=>s+x.quantity,0);
  const total=cart.reduce((s,x)=>s+x.price*x.quantity,0);

  useEffect(()=>{
    (async()=>{
      try {
        const raw=await AsyncStorage.getItem('uniwear-snack-state');
        if(raw){
          const d=JSON.parse(raw);
          setDark(!!d.dark); setSeenIntro(!!d.seenIntro); setProfile(d.profile||null);
          setAccounts(d.accounts||[]); setCart(d.cart||[]); setOrders(d.orders||[]);
          setIsAdmin(!!d.isAdmin);
          setScreen(d.profile?'app':(d.seenIntro?'signin':'intro'));
        } else setScreen('intro');
      } catch(e) { setScreen('intro'); }
      setReady(true);
    })();
  },[]);
  useEffect(()=>{
    if(!ready) return;
    AsyncStorage.setItem('uniwear-snack-state',JSON.stringify({dark,seenIntro,profile,accounts,cart,orders,isAdmin})).catch(()=>{});
  },[ready,dark,seenIntro,profile,accounts,cart,orders,isAdmin]);

  const filtered=useMemo(()=>PRODUCTS.filter(p=>
    (level==='All'||p.section===level) &&
    (group==='All'||p.group===group) &&
    (p.name+' '+p.section+' '+p.group).toLowerCase().includes(search.toLowerCase())
  ),[level,group,search]);

  const go=(next)=>{setScreen(next);};
  const openShop=(section='All')=>{setLevel(section);setGroup('All');setSearch('');setTab('Shop');setScreen('app');};
  const openProduct=(item)=>{setSelected(item);setSize(Object.keys(item.prices)[0]||'');setQty(1);go('product');};
  const addToCart=(item,chosenSize,amount)=>{
    if(!chosenSize || !item.prices[chosenSize]) return;
    setCart(old=>{
      const found=old.find(x=>x.id===item.id&&x.size===chosenSize);
      if(found) return old.map(x=>x.id===item.id&&x.size===chosenSize?{...x,quantity:Math.min(10,x.quantity+amount)}:x);
      return [...old,{id:item.id,size:chosenSize,quantity:amount,price:item.prices[chosenSize]}];
    });
    Alert.alert('Added to your cart','The item has been saved in your local demo cart.');
    go('app');setTab('Shop');
  };
  const changeQuantity=(line,delta)=>{
    setCart(old=>old.map(x=>x.id===line.id&&x.size===line.size?{...x,quantity:x.quantity+delta}:x).filter(x=>x.quantity>0&&x.quantity<=10));
  };
  const signIn=()=>{
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return Alert.alert('Check your email','Enter a valid email address.');
    if(password.length<8) return Alert.alert('Check your password','Enter at least 8 characters.');
    const found=accounts.find(a=>a.email.toLowerCase()===email.trim().toLowerCase());
    const next=found||{fullName:email.split('@')[0],studentNumber:'DEMO-STUDENT',email:email.trim()};
    setProfile(next);setIsAdmin(email.trim().toLowerCase()==='admin@uniwear.demo');
    setTab('Home');setScreen('app');
  };
  const signUp=()=>{
    if(fullName.trim().length<2||studentNumber.trim().length<2) return Alert.alert('Missing information','Enter your full name and student number.');
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return Alert.alert('Check your email','Enter a valid email address.');
    if(password.length<8) return Alert.alert('Check your password','Use at least 8 characters.');
    if(accounts.some(a=>a.email.toLowerCase()===email.trim().toLowerCase())) return Alert.alert('Account exists','This email already has a local demo account.');
    const next={fullName:fullName.trim(),studentNumber:studentNumber.trim(),email:email.trim()};
    setAccounts(old=>[...old,next]);setProfile(next);setIsAdmin(false);setScreen('app');setTab('Home');
  };
  const signOut=()=>Alert.alert('Sign out of UniWear?','Your cart and demo orders remain saved on this device.',[
    {text:'Cancel',style:'cancel'},{text:'Sign out',style:'destructive',onPress:()=>{setProfile(null);setIsAdmin(false);setScreen('signin');}}
  ]);
  const placeOrder=()=>{
    if(!cart.length) return;
    const ref='UW-'+String(Date.now()).slice(-6);
    const lines=cart.map(x=>({...x,name:PRODUCTS.find(p=>p.id===x.id)?.name||x.id}));
    const order={id:ref,order_number:ref,status:'Pending',total,created_at:new Date().toISOString(),items:lines,student_name:profile?.fullName||'Student',student_number:profile?.studentNumber||''};
    setOrders(old=>[order,...old]);setCart([]);setScreen('success');setSelected(null);
  };
  const cancelOrder=(id)=>Alert.alert('Cancel this order?','It is still pending. It will remain in your local order history.',[
    {text:'Keep order',style:'cancel'},
    {text:'Yes, cancel',style:'destructive',onPress:()=>setOrders(old=>old.map(o=>o.id===id&&o.status==='Pending'?{...o,status:'Cancelled'}:o))}
  ]);
  const openGallery=(ids=PHOTO_IDS)=>{setPhotoIds(ids);setPhotoIndex(0);setScreen('gallery');};
  const changeStatus=(id,next)=>setOrders(old=>old.map(o=>o.id===id?{...o,status:next}:o));

  const navItems=[['Home','⌂'],['Shop','▦'],['Orders','▤'],['Settings','⚙']];
  const setMainTab=(name)=>{setTab(name);setScreen('app');};
  const renderTabs=()=> <View style={[styles.tabBar,{backgroundColor:T.white,borderColor:T.line}]}>
    {navItems.map(([name,ico])=><Pressable key={name} onPress={()=>setMainTab(name)} style={styles.tabItem}>
      <View style={[styles.tabIcon,{backgroundColor:tab===name?T.warm:'transparent'}]}><Text style={{fontSize:20,color:tab===name?T.blue:T.muted}}>{ico}</Text></View>
      <Text style={{fontSize:10,fontWeight:tab===name?'800':'600',color:tab===name?T.blue:T.muted}}>{name}</Text>
    </Pressable>)}
  </View>;

  const renderIntro=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <View style={styles.introWrap}>
      <View style={{alignItems:'center'}}>
        <Image source={{uri:brandLogo}} resizeMode="contain" style={{width:175,height:105}} onError={()=>{}}/>
        <AppText color={T.blue} style={{fontSize:11,fontWeight:'800',letterSpacing:1.2}}>YOUR CAMPUS UNIFORMS, MADE SIMPLE</AppText>
      </View>
      <View style={styles.introProducts}>
        <Image source={{uri:productImage('male_shs_vest.png')}} resizeMode="contain" style={{width:'50%',height:190}}/>
        <Image source={{uri:productImage('college_skirt.png')}} resizeMode="contain" style={{width:'50%',height:190}}/>
      </View>
      <View style={{alignItems:'center'}}>
        <AppText bold style={{fontSize:22}}>Find your school-day essentials</AppText>
        <AppText muted style={{fontSize:13,lineHeight:20,textAlign:'center',marginTop:8}}>Browse uniforms, compare sizes and prepare your campus pickup order — all in one place.</AppText>
      </View>
      <Button title="Explore uniforms" onPress={()=>{setSeenIntro(true);setScreen('signin');}}/>
    </View>
  </SafeAreaView>;

  const renderAuth=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <KeyboardAvoidingView behavior={Platform.OS==='ios'?'padding':undefined} style={{flex:1}}>
      <ScrollView contentContainerStyle={{padding:22,paddingBottom:30}}>
        <AppText style={{fontSize:30,fontWeight:'900',letterSpacing:-1}}>UniWear</AppText>
        <View style={styles.campusHero}>
          <Image source={{uri:campusPhoto}} resizeMode="cover" style={StyleSheet.absoluteFillObject}/>
          <View style={styles.campusOverlay}/>
          <View style={{position:'absolute',bottom:19,left:18,right:18}}>
            <AppText color="#FFFFFF" bold style={{fontSize:22}}>New Era University</AppText>
            <Text style={{color:'#FFFFFF',fontSize:12,marginTop:4}}>Your campus essentials, one place.</Text>
          </View>
          <Pressable onPress={()=>setShowPhotoCredit(true)} style={styles.photoInfo}><Text style={{color:'#FFFFFF',fontSize:17}}>ⓘ</Text></Pressable>
        </View>
        <AppText style={{fontSize:27,fontWeight:'900',marginTop:21}}>{authMode==='signin'?'Welcome back':'Create student account'}</AppText>
        <AppText muted style={{fontSize:12,marginTop:5}}>{authMode==='signin'?'Sign in to browse uniforms and track your orders.':'Create a local preview profile to explore UniWear.'}</AppText>
        {authMode==='signup'?<>
          <TextInput value={fullName} onChangeText={setFullName} placeholder="Full name" placeholderTextColor={T.muted} style={[styles.input,{backgroundColor:T.white,borderColor:T.line,color:T.ink,marginTop:18}]}/>
          <TextInput value={studentNumber} onChangeText={setStudentNumber} placeholder="Student number" placeholderTextColor={T.muted} style={[styles.input,{backgroundColor:T.white,borderColor:T.line,color:T.ink}]}/>
        </>:null}
        <TextInput value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Email address" placeholderTextColor={T.muted} style={[styles.input,{backgroundColor:T.white,borderColor:T.line,color:T.ink,marginTop:18}]}/>
        <View style={[styles.passwordWrap,{backgroundColor:T.white,borderColor:T.line}]}>
          <TextInput value={password} onChangeText={setPassword} secureTextEntry={!showPassword} placeholder="Password" placeholderTextColor={T.muted} style={[styles.passwordInput,{color:T.ink}]}/>
          <Pressable onPress={()=>setShowPassword(!showPassword)}><AppText color={T.blue} bold style={{fontSize:11}}>{showPassword?'HIDE':'SHOW'}</AppText></Pressable>
        </View>
        {authMode==='signin'?<Pressable onPress={()=>Alert.alert('Password reset unavailable','Password reset requires an authentication backend. This offline prototype does not send email.')} style={{alignSelf:'flex-end',paddingVertical:8}}><AppText color={T.blue} bold style={{fontSize:12}}>Forgot password?</AppText></Pressable>:null}
        <Button title={authMode==='signin'?'Sign in to UniWear':'Create account'} onPress={authMode==='signin'?signIn:signUp} style={{marginTop:8}}/>
        <Pressable onPress={()=>setAuthMode(authMode==='signin'?'signup':'signin')} style={{alignItems:'center',padding:15}}>
          <AppText color={T.blue} bold style={{fontSize:12}}>{authMode==='signin'?'Create a student account':'Already have an account? Sign in'}</AppText>
        </Pressable>
        <View style={styles.localNotice}><AppText color={T.deep} bold style={{fontSize:11}}>Offline preview mode</AppText><AppText muted style={{fontSize:10,lineHeight:15,marginTop:3}}>Accounts are stored only on this device. Use any valid email and a password with at least 8 characters for a quick student preview.</AppText></View>
      </ScrollView>
    </KeyboardAvoidingView>
    <Modal transparent visible={showPhotoCredit} animationType="fade" onRequestClose={()=>setShowPhotoCredit(false)}>
      <View style={styles.modalShade}><View style={styles.dialog}>
        <AppText bold style={{fontSize:18}}>Campus photograph</AppText>
        <AppText muted style={{fontSize:12,lineHeight:19,marginTop:10}}>NEU Main Campus, Central Avenue, New Era, Quezon City. Photo by ErwinBriones, Wikimedia Commons, CC BY-SA 4.0.</AppText>
        <AppText color={C.blue} style={{fontSize:11,marginTop:8}}>commons.wikimedia.org · CC BY-SA 4.0</AppText>
        <Button title="Close" onPress={()=>setShowPhotoCredit(false)} style={{marginTop:17}}/>
      </View></View>
    </Modal>
  </SafeAreaView>;

  const renderHome=()=> <ScrollView style={{flex:1,backgroundColor:T.page}} contentContainerStyle={{padding:20,paddingBottom:28}}>
    <View style={styles.homeTop}><Brand/><Pressable onPress={()=>go('cart')} style={styles.cartIcon}><Text style={{fontSize:21}}>🛍</Text>{totalQty>0?<View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{totalQty}</Text></View>:null}</Pressable></View>
    <View style={styles.homeHero}>
      <View style={styles.heroRing}/>
      <Image source={{uri:productImage('college_polo.png')}} resizeMode="contain" style={styles.heroProduct}/>
      <View style={{position:'absolute',left:19,top:23,right:140}}>
        <Text style={{color:C.rose,fontSize:10,fontWeight:'900',letterSpacing:1.3}}>THE UNIFORM EDITION</Text>
        <Text style={{color:'#FFFFFF',fontSize:23,lineHeight:27,fontWeight:'900',marginTop:9}}>Your campus.\nYour perfect fit.</Text>
        <Text style={{color:'#D8E0E5',fontSize:11,lineHeight:16,marginTop:9}}>Explore SHS, college & P.E. essentials.</Text>
        <Pressable onPress={()=>openShop('All')} style={styles.heroCta}><Text style={{color:C.deep,fontWeight:'900',fontSize:11}}>Shop now  →</Text></Pressable>
      </View>
    </View>
    <View style={styles.sectionRow}><AppText bold style={styles.sectionTitle}>Shop by level</AppText></View>
    <View style={{flexDirection:'row',gap:10,marginTop:10}}>
      <Pressable onPress={()=>openShop('Senior High')} style={[styles.levelCard,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:23}}>🎓</Text><AppText bold style={{fontSize:14,marginTop:'auto'}}>Senior High</AppText><AppText muted style={{fontSize:10,marginTop:3}}>Grades 11–12</AppText></Pressable>
      <Pressable onPress={()=>openShop('College')} style={[styles.levelCard,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:23}}>🏛️</Text><AppText bold style={{fontSize:14,marginTop:'auto'}}>College</AppText><AppText muted style={{fontSize:10,marginTop:3}}>University</AppText></Pressable>
    </View>
    <Pressable onPress={()=>openShop('Integrated')} style={[styles.integratedRow,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:21}}>⚽</Text><AppText bold style={{flex:1,marginLeft:11}}>Integrated School & P.E.</AppText><AppText muted>›</AppText></Pressable>
    <View style={[styles.sectionRow,{marginTop:25}]}><AppText bold style={styles.sectionTitle}>Popular uniforms</AppText><Pressable onPress={()=>openShop('All')}><AppText color={T.blue} bold style={{fontSize:12}}>See all →</AppText></Pressable></View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:12,paddingTop:11}}>
      {['college-polo','college-skirt','shs-m-vest','neu-pants'].map(id=>{const p=PRODUCTS.find(x=>x.id===id);return <View key={id} style={{width:166}}><ProductCard item={p} onPress={()=>openProduct(p)} theme={T}/></View>;})}
    </ScrollView>
    <View style={[styles.localNotice,{marginTop:22,backgroundColor:T.warm}]}><AppText bold color={T.deep} style={{fontSize:11}}>Product information note</AppText><AppText muted style={{fontSize:10,lineHeight:15,marginTop:4}}>Prices are copied from the project audit. PE items are view-only because no reliable price was visible. Some image/category matches need supplier confirmation.</AppText></View>
  </ScrollView>;

  const renderShop=()=> <View style={{flex:1,backgroundColor:T.page,paddingHorizontal:18,paddingTop:16}}>
    <Header title="Shop uniforms" subtitle="Find the right pieces for every school day." right={<Pressable onPress={()=>go('cart')} style={styles.cartIcon}><Text style={{fontSize:20}}>🛍</Text>{totalQty>0?<View style={styles.cartBadge}><Text style={styles.cartBadgeText}>{totalQty}</Text></View>:null}</Pressable>}/>
    <View style={[styles.searchWrap,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:19,color:T.blue}}>⌕</Text><TextInput value={search} onChangeText={setSearch} placeholder="Search uniforms, pants, skirts…" placeholderTextColor={T.muted} style={{flex:1,color:T.ink,fontSize:12,padding:0,marginLeft:9}}/>{search?<Pressable onPress={()=>setSearch('')}><Text style={{color:T.muted}}>×</Text></Pressable>:null}</View>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingVertical:13}}>
      {LEVELS.map(s=><Pressable key={s} onPress={()=>{setLevel(s);setGroup('All');}} style={[styles.filterChip,{backgroundColor:level===s?T.warm:T.white,borderColor:level===s?T.blue:T.line}]}><Text style={{fontSize:11,color:level===s?T.blue:T.muted,fontWeight:'700'}}>{s}</Text></Pressable>)}
    </ScrollView>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{gap:8,paddingBottom:14}}>
      {GROUPS.map(s=><Pressable key={s} onPress={()=>setGroup(s)} style={[styles.filterChip,{backgroundColor:group===s?T.warm:T.white,borderColor:group===s?T.blue:T.line}]}><Text style={{fontSize:11,color:group===s?T.blue:T.muted,fontWeight:'700'}}>{s}</Text></Pressable>)}
    </ScrollView>
    <View style={styles.sectionRow}><AppText bold style={styles.sectionTitle}>All products</AppText><AppText muted style={{fontSize:11}}>{filtered.length} items</AppText></View>
    <FlatList data={filtered} keyExtractor={x=>x.id} numColumns={2} columnWrapperStyle={{gap:12}} contentContainerStyle={{paddingTop:12,paddingBottom:24}} showsVerticalScrollIndicator={false}
      ListEmptyComponent={<Empty icon="🔎" title="No matching uniforms" detail="Try changing your search or filters."/>}
      renderItem={({item})=><View style={{flex:1,marginBottom:12}}><ProductCard item={item} onPress={()=>openProduct(item)} theme={T}/></View>}/>
  </View>;

  const renderProduct=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <View style={styles.detailHeader}><Pressable onPress={()=>go('app')}><AppText color={T.blue} bold style={{fontSize:14}}>‹  Back</AppText></Pressable><AppText bold>Product details</AppText><Pressable onPress={()=>go('cart')}><AppText color={T.blue}>🛍 {totalQty||''}</AppText></Pressable></View>
    <ScrollView contentContainerStyle={{padding:19,paddingBottom:24}}>
      <ProductImage item={selected} height={330} radius={23}/>
      <AppText color={T.rose} bold style={{fontSize:10,letterSpacing:1.2,marginTop:19}}>{selected.section.toUpperCase()}  /  {selected.group.toUpperCase()}</AppText>
      <AppText bold style={{fontSize:26,marginTop:6}}>{selected.name}</AppText>
      <AppText muted style={{fontSize:13,lineHeight:20,marginTop:7}}>{selected.description}</AppText>
      {selected.illustration||selected.needsVerification?<View style={styles.warningNote}><AppText color="#9B4357" style={{fontSize:11,lineHeight:16}}>{selected.illustration?'Illustrative image — supplier product photo has not been verified.':'Photo category needs supplier verification before live use.'}</AppText></View>:null}
      {selected.sources?.length?<Pressable onPress={()=>openGallery(selected.sources)} style={{paddingVertical:13,flexDirection:'row',alignItems:'center',gap:8}}><AppText color={T.blue} bold style={{fontSize:12}}>▧  View original photographed samples</AppText></Pressable>:null}
      <View style={styles.sectionRow}><AppText bold style={styles.sectionTitle}>Choose a size</AppText><Pressable onPress={()=>go('sizeguide')}><AppText color={T.blue} bold style={{fontSize:11}}>Size tips</AppText></Pressable></View>
      {!Object.keys(selected.prices).length?<AppText muted style={{fontSize:12,lineHeight:18,marginTop:12}}>This item is on display only. The photographed price sheet did not show a reliable price.</AppText>:
        <View style={{flexDirection:'row',flexWrap:'wrap',gap:8,marginTop:12}}>{Object.entries(selected.prices).map(([s,p])=><Pressable key={s} onPress={()=>setSize(s)} style={[styles.sizeChip,{backgroundColor:size===s?T.warm:T.white,borderColor:size===s?T.blue:T.line}]}><Text style={{fontSize:11,color:size===s?T.blue:T.ink,fontWeight:'700'}}>{s} · {money(p)}</Text></Pressable>)}</View>}
      <View style={[styles.sectionRow,{marginTop:22}]}><AppText bold style={styles.sectionTitle}>Quantity</AppText><View style={{flexDirection:'row',alignItems:'center',gap:17}}><Pressable onPress={()=>setQty(Math.max(1,qty-1))} style={styles.qtyButton}><Text>−</Text></Pressable><AppText bold>{qty}</AppText><Pressable onPress={()=>setQty(Math.min(10,qty+1))} style={styles.qtyButton}><Text>＋</Text></Pressable></View></View>
      <View style={styles.totalBar}><View><AppText muted style={{fontSize:11}}>Total</AppText><AppText color={T.blue} bold style={{fontSize:20}}>{size?money((selected.prices[size]||0)*qty):'Not available'}</AppText></View><Button title="Add to cart" disabled={!size||!selected.prices[size]} onPress={()=>addToCart(selected,size,qty)} style={{flex:1,marginLeft:14}}/></View>
    </ScrollView>
  </SafeAreaView>;

  const renderCart=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <Header title={'My cart ('+totalQty+')'} subtitle="Review your selected uniforms."/>
    {!cart.length?<Empty title="Your cart is empty" detail="Explore the uniform catalog to add your first item." action="Continue shopping" onAction={()=>{setTab('Shop');go('app');}}/>:
      <><ScrollView contentContainerStyle={{padding:18,paddingBottom:20}}>{cart.map(line=>{const p=PRODUCTS.find(x=>x.id===line.id);return <View key={line.id+line.size} style={[styles.cartLine,{backgroundColor:T.white,borderColor:T.line}]}><ProductImage item={p} height={108} radius={12}/><View style={{flex:1}}><AppText bold style={{fontSize:13}}>{p.name}</AppText><AppText muted style={{fontSize:10,marginTop:5}}>Size {line.size}  ·  {money(line.price)} each</AppText><AppText color={T.blue} bold style={{fontSize:14,marginTop:7}}>{money(line.price*line.quantity)}</AppText><View style={{flexDirection:'row',alignItems:'center',gap:14,marginTop:6}}><Pressable onPress={()=>changeQuantity(line,-1)} style={styles.qtyButton}><Text>−</Text></Pressable><AppText bold>{line.quantity}</AppText><Pressable onPress={()=>changeQuantity(line,1)} disabled={line.quantity>=10} style={styles.qtyButton}><Text>＋</Text></Pressable></View></View></View>;})}</ScrollView>
      <View style={[styles.checkoutFooter,{backgroundColor:T.white,borderColor:T.line}]}><View style={styles.sectionRow}><AppText bold>Order total</AppText><AppText color={T.blue} bold style={{fontSize:21}}>{money(total)}</AppText></View><Button title="Proceed to checkout" onPress={()=>go('checkout')}/></View></>}
  </SafeAreaView>;

  const renderCheckout=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <Header title="Checkout" subtitle="Review your campus pickup order."/>
    <ScrollView contentContainerStyle={{padding:19,paddingBottom:30}}>
      <AppText bold style={styles.sectionTitle}>Student information</AppText>
      <View style={[styles.infoCard,{backgroundColor:T.white,borderColor:T.line}]}><AppText bold>{profile?.fullName||'Student'}</AppText><AppText muted style={{fontSize:11,marginTop:4}}>{profile?.studentNumber||''}</AppText></View>
      <AppText bold style={[styles.sectionTitle,{marginTop:22}]}>Pickup & payment</AppText>
      <View style={[styles.infoCard,{backgroundColor:T.white,borderColor:T.line}]}><AppText bold>Campus counter pickup</AppText><AppText muted style={{fontSize:11,marginTop:4}}>Pay at counter</AppText></View>
      <AppText bold style={[styles.sectionTitle,{marginTop:22}]}>Order summary</AppText>
      {cart.map(line=><View key={line.id+line.size} style={styles.summaryLine}><View style={{flex:1}}><AppText style={{fontSize:12}}>{PRODUCTS.find(p=>p.id===line.id)?.name}</AppText><AppText muted style={{fontSize:10}}>Size {line.size} · Qty {line.quantity}</AppText></View><AppText bold>{money(line.price*line.quantity)}</AppText></View>)}
      <View style={[styles.sectionRow,{borderTopWidth:1,borderColor:T.line,paddingTop:15,marginTop:10}]}><AppText bold>Estimated total</AppText><AppText color={T.blue} bold style={{fontSize:20}}>{money(total)}</AppText></View>
      <View style={styles.warningNote}><AppText color="#9B4357" style={{fontSize:11,lineHeight:16}}>Demo checkout only. This creates a local sample order on this device; it is not sent to the school or a backend.</AppText></View>
      <Button title="Place demo order" onPress={placeOrder} style={{marginTop:15}}/>
    </ScrollView>
  </SafeAreaView>;

  const renderSuccess=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}><View style={styles.empty}>
    <Text style={{fontSize:78,color:T.blue}}>✓</Text><AppText bold style={{fontSize:25,marginTop:17}}>Order placed!</AppText>
    <AppText muted style={{fontSize:12,textAlign:'center',lineHeight:19,marginTop:8}}>Your demo order is saved locally. Track its sample progress in My Orders.</AppText>
    <AppText color={T.blue} bold style={{fontSize:20,marginTop:17}}>{orders[0]?.order_number}</AppText>
    <Button title="Back to UniWear" onPress={()=>{setScreen('app');setTab('Home');}} style={{marginTop:24,minWidth:210}}/>
  </View></SafeAreaView>;

  const renderOrders=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <Header title="My orders" subtitle="Keep track of your campus pickup orders."/>
    {!orders.length?<Empty icon="📦" title="No orders yet" detail="Your orders will appear here after checkout."/>:
      <ScrollView contentContainerStyle={{padding:18,paddingBottom:24}}>{orders.map(order=>{
        const pos=ORDER_STEPS.indexOf(order.status);
        return <View key={order.id} style={[styles.orderCard,{backgroundColor:T.white,borderColor:T.line}]}>
          <View style={styles.sectionRow}><AppText color={T.blue} bold style={{fontSize:14}}>Order #{order.order_number}</AppText><View style={styles.statusPill}><Text style={styles.statusText}>{order.status}</Text></View></View>
          <AppText muted style={{fontSize:10,marginTop:5}}>{new Date(order.created_at).toLocaleDateString()}</AppText>
          {order.items.map((item,i)=><AppText key={i} style={{fontSize:12,marginTop:7}}>{item.quantity}× {item.name} · {item.size}</AppText>)}
          <View style={[styles.sectionRow,{borderTopWidth:1,borderColor:T.line,paddingTop:11,marginTop:12}]}><AppText muted>Total</AppText><AppText color={T.blue} bold>{money(order.total)}</AppText></View>
          <AppText bold style={{fontSize:12,marginTop:13}}>Order progress</AppText>
          {order.status==='Cancelled'?<AppText muted style={{fontSize:11,marginTop:8}}>This order was cancelled.</AppText>:ORDER_STEPS.map((step,i)=><View key={step} style={{flexDirection:'row',alignItems:'center',marginTop:8}}><Text style={{color:i<=pos?T.blue:'#C8C7C4',fontSize:15}}>{i<=pos?'●':'○'}</Text><AppText style={{fontSize:11,marginLeft:9,color:i<=pos?T.ink:T.muted,fontWeight:i<=pos?'700':'400'}}>{step}</AppText></View>)}
          {order.status==='Pending'?<Pressable onPress={()=>cancelOrder(order.id)} style={styles.cancelButton}><AppText color="#AF4242" bold style={{fontSize:11}}>×  Cancel order</AppText></Pressable>:null}
        </View>;
      })}</ScrollView>}
  </SafeAreaView>;

  const renderSettings=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <ScrollView contentContainerStyle={{padding:19,paddingBottom:30}}>
      <AppText style={styles.pageTitle}>Settings</AppText><AppText muted style={styles.pageSubtitle}>Make UniWear yours.</AppText>
      <Pressable onPress={()=>go('sizeguide')} style={[styles.settingRow,{backgroundColor:T.white,borderColor:T.line,marginTop:23}]}><Text style={{fontSize:22}}>📏</Text><View style={{flex:1}}><AppText bold>Size selection guide</AppText><AppText muted style={{fontSize:10,marginTop:3}}>Choose the right uniform size</AppText></View><AppText muted style={{fontSize:22}}>›</AppText></Pressable>
      <Pressable onPress={()=>openGallery(PHOTO_IDS)} style={[styles.settingRow,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:22}}>▧</Text><View style={{flex:1}}><AppText bold>Original uniform photos</AppText><AppText muted style={{fontSize:10,marginTop:3}}>Browse all 18 source photographs</AppText></View><AppText muted style={{fontSize:22}}>›</AppText></Pressable>
      {isAdmin?<Pressable onPress={()=>go('admin')} style={[styles.settingRow,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:22}}>⚙</Text><View style={{flex:1}}><AppText bold>Admin console</AppText><AppText muted style={{fontSize:10,marginTop:3}}>Manage local demo orders</AppText></View><AppText muted style={{fontSize:22}}>›</AppText></Pressable>:null}
      <AppText muted style={{fontSize:11,fontWeight:'800',letterSpacing:1.3,marginTop:22,marginBottom:9}}>APPEARANCE</AppText>
      <View style={[styles.settingRow,{backgroundColor:T.white,borderColor:T.line}]}><Text style={{fontSize:22}}>◐</Text><View style={{flex:1}}><AppText bold>Dark mode</AppText><AppText muted style={{fontSize:10,marginTop:3}}>{dark?'Dark appearance enabled':'Light appearance enabled'}</AppText></View><Switch value={dark} onValueChange={setDark} trackColor={{true:T.blue}}/></View>
      <AppText muted style={{fontSize:11,fontWeight:'800',letterSpacing:1.3,marginTop:22,marginBottom:9}}>ACCOUNT</AppText>
      <View style={[styles.infoCard,{backgroundColor:T.white,borderColor:T.line}]}>
        <AppText muted style={{fontSize:10}}>Signed in as</AppText><AppText bold style={{marginTop:4}}>{profile?.fullName||'Student'}</AppText>
        <AppText muted style={{fontSize:10,marginTop:4}}>Student number: {profile?.studentNumber||''}</AppText>
        <Button title="Sign out" secondary onPress={signOut} style={{marginTop:13,alignSelf:'flex-start',paddingHorizontal:20}}/>
      </View>
      <View style={[styles.localNotice,{backgroundColor:T.warm,marginTop:17}]}><AppText color={T.deep} bold style={{fontSize:11}}>Offline demo mode</AppText><AppText muted style={{fontSize:10,lineHeight:15,marginTop:4}}>Profiles, cart, settings and sample orders are stored locally on this device. They are not shared with other users.</AppText></View>
      {!isAdmin?<Pressable onPress={()=>Alert.alert('Admin preview','Enable a local-only admin preview? This does not grant real admin permissions.',[{text:'Cancel',style:'cancel'},{text:'Enable preview',onPress:()=>{setIsAdmin(true);go('admin');}}])} style={{paddingVertical:16,alignItems:'center'}}><AppText color={T.blue} style={{fontSize:10}}>Preview admin tools (local demo only)</AppText></Pressable>:null}
    </ScrollView>
  </SafeAreaView>;

  const renderSizeGuide=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <View style={styles.detailHeader}><Pressable onPress={()=>go('app')}><AppText color={T.blue} bold>‹  Back</AppText></Pressable><AppText bold>Size selection guide</AppText><View style={{width:40}}/></View>
    <ScrollView contentContainerStyle={{padding:20}}>
      <AppText bold style={styles.sectionTitle}>Find the right size</AppText>
      <AppText muted style={{fontSize:12,lineHeight:20,marginTop:10}}>The photographed counter lists provide size names and prices, but not physical body measurements. We do not invent chest, waist, or length measurements.</AppText>
      {[['👕','Blouses, vests and polos','Choose XS, S, M, L or an XL size shown for that product.'],['📏','Numbered pants & skirts','Select the size number (#24, #26, #28, etc.) printed for your item.'],['🏫','Before paying','Try on a sample at the uniform counter and confirm availability.']].map(([icon,title,desc])=><View key={title} style={[styles.infoCard,{backgroundColor:T.white,borderColor:T.line,marginTop:12,flexDirection:'row',gap:12}]}><Text style={{fontSize:23}}>{icon}</Text><View style={{flex:1}}><AppText bold>{title}</AppText><AppText muted style={{fontSize:11,lineHeight:17,marginTop:4}}>{desc}</AppText></View></View>)}
      <Button title="View original price lists" onPress={()=>openGallery([543,544])} style={{marginTop:18}}/>
    </ScrollView>
  </SafeAreaView>;

  const renderGallery=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <View style={styles.detailHeader}><Pressable onPress={()=>go('app')}><AppText color={T.blue} bold>‹  Back</AppText></Pressable><AppText bold>{photoIds.length===2?'Original price lists':'Original photo archive'}</AppText><View style={{width:40}}/></View>
    <FlatList data={photoIds} keyExtractor={n=>String(n)} numColumns={3} contentContainerStyle={{padding:12,paddingBottom:24}} columnWrapperStyle={{gap:9}} renderItem={({item,index})=><Pressable onPress={()=>{setPhotoIndex(index);go('photo');}} style={styles.photoThumb}><Image source={{uri:sourceImage(item)}} resizeMode="cover" style={{width:'100%',height:'100%'}}/><View style={styles.photoLabel}><Text style={{color:'#FFFFFF',fontSize:10,fontWeight:'800'}}>IMG_0{item}</Text></View></Pressable>}/>
  </SafeAreaView>;

  const renderPhoto=()=> <SafeAreaView style={[styles.safe,{backgroundColor:'#12171D'}]}>
    <View style={[styles.detailHeader,{backgroundColor:'#12171D'}]}><Pressable onPress={()=>go('gallery')}><Text style={{color:'#FFFFFF',fontWeight:'800'}}>‹  Back</Text></Pressable><Text style={{color:'#FFFFFF',fontWeight:'800'}}>IMG_0{photoIds[photoIndex]}  ·  {photoIndex+1}/{photoIds.length}</Text><View style={{width:35}}/></View>
    <View style={{flex:1,justifyContent:'center',alignItems:'center'}}>
      <Image source={{uri:sourceImage(photoIds[photoIndex])}} resizeMode="contain" style={{width:'100%',height:'88%'}}/>
    </View>
    <View style={{flexDirection:'row',justifyContent:'space-between',padding:18}}><Pressable disabled={photoIndex===0} onPress={()=>setPhotoIndex(i=>i-1)}><Text style={{color:'#FFFFFF',fontWeight:'800'}}>‹ Previous</Text></Pressable><Pressable disabled={photoIndex===photoIds.length-1} onPress={()=>setPhotoIndex(i=>i+1)}><Text style={{color:'#FFFFFF',fontWeight:'800'}}>Next ›</Text></Pressable></View>
  </SafeAreaView>;

  const renderAdmin=()=> <SafeAreaView style={[styles.safe,{backgroundColor:T.page}]}>
    <View style={styles.detailHeader}><Pressable onPress={()=>go('app')}><AppText color={T.blue} bold>‹  Back</AppText></Pressable><AppText bold>Admin preview</AppText><View style={{width:40}}/></View>
    <ScrollView contentContainerStyle={{padding:18}}>
      <View style={{flexDirection:'row',gap:10}}><View style={[styles.metric,{backgroundColor:T.white,borderColor:T.line,flex:1}]}><AppText color={T.blue} bold style={{fontSize:20}}>{orders.length}</AppText><AppText muted style={{fontSize:10}}>Orders</AppText></View><View style={[styles.metric,{backgroundColor:T.white,borderColor:T.line,flex:1}]}><AppText color={T.blue} bold style={{fontSize:20}}>{money(orders.reduce((s,o)=>s+o.total,0))}</AppText><AppText muted style={{fontSize:10}}>Order total</AppText></View></View>
      <AppText bold style={[styles.sectionTitle,{marginTop:22}]}>Manage demo orders</AppText>
      {!orders.length?<AppText muted style={{fontSize:12,marginTop:12}}>No orders have been placed on this device.</AppText>:orders.map(order=>{
        const allowed=order.status==='Pending'?['Confirmed','Cancelled']:order.status==='Confirmed'?['Preparing','Cancelled']:order.status==='Preparing'?['Ready for Pickup','Cancelled']:order.status==='Ready for Pickup'?['Completed','Cancelled']:[];
        return <View key={order.id} style={[styles.orderCard,{backgroundColor:T.white,borderColor:T.line,marginTop:12}]}>
          <AppText color={T.blue} bold>{order.order_number}</AppText><AppText muted style={{fontSize:11,marginTop:4}}>{order.student_name} · {order.student_number}</AppText>
          <AppText style={{fontSize:11,marginTop:7}}>{order.items.length} line items · {money(order.total)}</AppText>
          {order.items.map((item,i)=><AppText key={i} muted style={{fontSize:10,marginTop:3}}>{item.quantity}× {item.name} · {item.size}</AppText>)}
          <AppText bold style={{fontSize:11,marginTop:10}}>Status: {order.status}</AppText>
          <View style={{flexDirection:'row',flexWrap:'wrap',gap:7,marginTop:8}}>{allowed.map(s=><Pressable key={s} onPress={()=>changeStatus(order.id,s)} style={styles.filterChip}><Text style={{color:C.blue,fontSize:10,fontWeight:'800'}}>{s}</Text></Pressable>)}</View>
        </View>;
      })}
      <View style={styles.warningNote}><AppText color="#9B4357" style={{fontSize:11,lineHeight:16}}>This admin screen is a local UI demonstration only. It cannot manage real student orders or grant secure admin access without a backend.</AppText></View>
    </ScrollView>
  </SafeAreaView>;

  if(!ready) return <View style={[styles.loading,{backgroundColor:T.page}]}><AppText color={T.blue} bold>UniWear</AppText><AppText muted style={{fontSize:11,marginTop:8}}>Loading your saved preview…</AppText></View>;

  let content;
  if(screen==='intro') content=renderIntro();
  else if(screen==='signin') content=renderAuth();
  else if(screen==='product') content=renderProduct();
  else if(screen==='cart') content=renderCart();
  else if(screen==='checkout') content=renderCheckout();
  else if(screen==='success') content=renderSuccess();
  else if(screen==='sizeguide') content=renderSizeGuide();
  else if(screen==='gallery') content=renderGallery();
  else if(screen==='photo') content=renderPhoto();
  else if(screen==='admin') content=renderAdmin();
  else if(tab==='Shop') content=renderShop();
  else if(tab==='Orders') content=renderOrders();
  else if(tab==='Settings') content=renderSettings();
  else content=renderHome();

  return <View style={[styles.app,{backgroundColor:T.page}]}>
    <StatusBar barStyle={dark?'light-content':'dark-content'} backgroundColor={T.page}/>
    {content}
    {screen==='app'?renderTabs():null}
  </View>;
}

const styles=StyleSheet.create({
  app:{flex:1},safe:{flex:1},loading:{flex:1,alignItems:'center',justifyContent:'center'},
  button:{backgroundColor:C.blue,borderRadius:14,minHeight:51,alignItems:'center',justifyContent:'center',paddingHorizontal:17,paddingVertical:13},
  buttonSecondary:{backgroundColor:C.warm,borderWidth:1,borderColor:'#DCE7FF'},
  buttonText:{color:'#FFFFFF',fontWeight:'800',fontSize:13},
  introWrap:{flex:1,padding:27,justifyContent:'space-between',paddingBottom:24},
  introProducts:{height:220,backgroundColor:C.warm,borderRadius:24,flexDirection:'row',alignItems:'center',overflow:'hidden',padding:8},
  campusHero:{height:230,borderRadius:25,overflow:'hidden',marginTop:22,backgroundColor:C.blue},
  campusOverlay:{...StyleSheet.absoluteFillObject,backgroundColor:'rgba(12,24,43,0.35)'},
  photoInfo:{position:'absolute',top:9,right:9,width:32,height:32,borderRadius:16,backgroundColor:'rgba(0,0,0,.25)',alignItems:'center',justifyContent:'center'},
  input:{height:51,borderWidth:1,borderRadius:14,paddingHorizontal:15,fontSize:13,marginBottom:11},
  passwordWrap:{height:51,borderWidth:1,borderRadius:14,paddingHorizontal:15,flexDirection:'row',alignItems:'center',marginBottom:8},
  passwordInput:{flex:1,fontSize:13,padding:0},
  localNotice:{backgroundColor:'#EDF2FF',borderRadius:13,padding:13,marginTop:7},
  modalShade:{flex:1,backgroundColor:'rgba(0,0,0,.45)',justifyContent:'center',padding:24},
  dialog:{backgroundColor:'#FFFFFF',borderRadius:19,padding:19},
  homeTop:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:21},
  cartIcon:{width:43,height:43,borderRadius:14,backgroundColor:'#FFFFFF',borderWidth:1,borderColor:C.line,alignItems:'center',justifyContent:'center'},
  cartBadge:{position:'absolute',top:-4,right:-4,width:17,height:17,borderRadius:9,backgroundColor:C.rose,alignItems:'center',justifyContent:'center'},
  cartBadgeText:{color:'#FFFFFF',fontSize:9,fontWeight:'900'},
  homeHero:{height:192,borderRadius:21,backgroundColor:C.blue,overflow:'hidden',marginBottom:22},
  heroRing:{position:'absolute',width:220,height:220,borderRadius:110,borderWidth:31,borderColor:'rgba(232,93,120,.38)',right:-47,top:-35},
  heroProduct:{position:'absolute',right:-18,top:20,bottom:10,width:160,height:160},
  heroCta:{alignSelf:'flex-start',backgroundColor:'#F4E6D2',borderRadius:11,paddingHorizontal:14,paddingVertical:9,marginTop:12},
  sectionRow:{flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  sectionTitle:{fontSize:18,fontWeight:'900',letterSpacing:-.35},
  levelCard:{flex:1,height:110,borderWidth:1,borderRadius:17,padding:14},
  integratedRow:{marginTop:10,padding:14,borderWidth:1,borderRadius:16,flexDirection:'row',alignItems:'center'},
  productCard:{backgroundColor:'#FFFFFF',borderRadius:18,borderWidth:1,borderColor:C.line,padding:10,minHeight:222},
  illustrationTag:{position:'absolute',bottom:7,left:7,backgroundColor:'rgba(255,255,255,.94)',borderRadius:6,paddingHorizontal:6,paddingVertical:3},
  illustrationText:{fontSize:8,color:C.muted,fontWeight:'800',letterSpacing:.3},
  pageHeader:{flexDirection:'row',alignItems:'center',justifyContent:'space-between',marginBottom:18},
  pageTitle:{fontSize:26,fontWeight:'900',letterSpacing:-.7},
  pageSubtitle:{fontSize:12,marginTop:5},
  searchWrap:{height:47,borderWidth:1,borderRadius:14,paddingHorizontal:13,flexDirection:'row',alignItems:'center'},
  filterChip:{borderWidth:1,borderColor:C.line,backgroundColor:'#FFFFFF',borderRadius:11,paddingHorizontal:12,paddingVertical:9},
  productCardGrid:{flex:1},
  empty:{flex:1,alignItems:'center',justifyContent:'center',paddingHorizontal:27},
  tabBar:{height:72,borderTopWidth:1,flexDirection:'row',alignItems:'center',justifyContent:'space-around',paddingBottom:4},
  tabItem:{flex:1,alignItems:'center',justifyContent:'center',gap:3},
  tabIcon:{minWidth:43,height:31,borderRadius:12,alignItems:'center',justifyContent:'center'},
  detailHeader:{height:54,paddingHorizontal:18,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},
  warningNote:{backgroundColor:'#FFF0F3',borderRadius:12,padding:11,marginTop:12},
  sizeChip:{borderWidth:1,borderRadius:11,paddingHorizontal:11,paddingVertical:10},
  qtyButton:{width:30,height:30,borderRadius:9,borderWidth:1,borderColor:C.line,alignItems:'center',justifyContent:'center',backgroundColor:'#FFFFFF'},
  totalBar:{flexDirection:'row',alignItems:'center',paddingTop:17,marginTop:22,borderTopWidth:1,borderColor:C.line},
  cartLine:{borderWidth:1,borderRadius:17,padding:10,flexDirection:'row',gap:12,marginBottom:12},
  checkoutFooter:{padding:16,borderTopWidth:1},
  infoCard:{borderWidth:1,borderRadius:16,padding:15,marginTop:10},
  summaryLine:{flexDirection:'row',alignItems:'center',paddingVertical:10,borderBottomWidth:1,borderColor:C.line},
  orderCard:{borderWidth:1,borderRadius:19,padding:15,marginBottom:12},
  statusPill:{backgroundColor:'#FFF0F3',borderRadius:8,paddingHorizontal:9,paddingVertical:5},
  statusText:{color:'#9B4357',fontSize:9,fontWeight:'900'},
  cancelButton:{borderWidth:1,borderColor:'#CF8E8E',borderRadius:10,padding:11,alignItems:'center',marginTop:14},
  settingRow:{borderWidth:1,borderRadius:17,padding:15,flexDirection:'row',alignItems:'center',gap:12,marginBottom:10},
  metric:{borderWidth:1,borderRadius:15,padding:15},
  photoThumb:{flex:1,height:144,borderRadius:12,overflow:'hidden',backgroundColor:C.warm,marginBottom:9},
  photoLabel:{position:'absolute',bottom:0,left:0,right:0,backgroundColor:'rgba(21,84,232,.86)',padding:6,alignItems:'center'},
});
