import React, { useMemo, useState } from 'react';
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

// UniWear Expo Snack prototype.
// Frontend-only demo: product, cart and order data live in local React state.
// No Supabase keys, network calls, or backend integration are used.

const PALETTE = {
  blue: '#1554E8',
  deepBlue: '#103DB5',
  rose: '#E85D78',
  page: '#F7F9FF',
  white: '#FFFFFF',
  ink: '#1D2433',
  muted: '#68738A',
  line: '#E1E7F2',
  paleBlue: '#EDF2FF',
  paleRose: '#FFF0F3',
};

const PRODUCTS = [
  { id: 'polo', name: 'College Polo Shirt', category: 'College', price: 450, tag: 'POPULAR', glyph: '👕', tint: '#EAF0FF', detail: 'A clean everyday campus essential.' },
  { id: 'vest', name: 'Senior High Vest', category: 'Senior High', price: 520, tag: 'UNIFORM', glyph: '🦺', tint: '#FCEEF1', detail: 'A classic uniform layer for school days.' },
  { id: 'blouse', name: 'School Blouse', category: 'Senior High', price: 390, tag: 'ESSENTIAL', glyph: '👚', tint: '#F1EDFF', detail: 'A comfortable uniform staple.' },
  { id: 'skirt', name: 'College Skirt', category: 'College', price: 430, tag: 'UNIFORM', glyph: '👗', tint: '#EAF5F2', detail: 'A polished fit for your campus routine.' },
  { id: 'pants', name: 'Uniform Trousers', category: 'College', price: 480, tag: 'ESSENTIAL', glyph: '👖', tint: '#EEF2F6', detail: 'A versatile uniform bottom.' },
  { id: 'pe', name: 'PE Shirt', category: 'PE & Sports', price: 280, tag: 'CAMPUS PICK', glyph: '🏃', tint: '#FFF3E8', detail: 'Made for active school days.' },
];

const CATEGORIES = ['All', 'College', 'Senior High', 'PE & Sports'];
const money = (value) => '₱' + value.toLocaleString('en-PH');

function Brand({ dark = false }) {
  return (
    <View style={styles.brandRow}>
      <View style={styles.brandMark}><Text style={styles.brandMarkText}>U</Text></View>
      <Text style={[styles.brandName, dark && { color: '#F1F4FC' }]}>UniWear<Text style={{ color: PALETTE.rose }}>.</Text></Text>
    </View>
  );
}

function ProductArt({ item, large = false }) {
  return (
    <View style={[styles.productArt, { backgroundColor: item.tint }, large && styles.productArtLarge]}>
      <Text style={{ fontSize: large ? 92 : 58 }}>{item.glyph}</Text>
      <View style={styles.artTag}><Text style={styles.artTagText}>UNIWEAR</Text></View>
    </View>
  );
}

function SectionHeading({ title, action, onAction }) {
  return (
    <View style={styles.sectionHeading}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Pressable onPress={onAction}><Text style={styles.linkText}>{action}  ›</Text></Pressable> : null}
    </View>
  );
}

function ProductCard({ item, onPress, compact = false }) {
  return (
    <Pressable onPress={onPress} style={[styles.productCard, compact && styles.productCardCompact]}>
      <ProductArt item={item} />
      <View style={styles.productInfo}>
        <Text style={styles.productTag}>{item.tag}</Text>
        <Text numberOfLines={2} style={styles.productName}>{item.name}</Text>
        <View style={styles.priceRow}>
          <Text style={styles.productPrice}>{money(item.price)}</Text>
          <View style={styles.addCircle}><Text style={styles.addCircleText}>＋</Text></View>
        </View>
      </View>
    </Pressable>
  );
}

export default function App() {
  const [tab, setTab] = useState('Home');
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [cart, setCart] = useState([]);
  const [orders, setOrders] = useState([]);
  const [selected, setSelected] = useState(null);
  const [dark, setDark] = useState(false);

  const theme = dark ? {
    page: '#191D27', surface: '#242A37', ink: '#F1F4FC',
    muted: '#ADB7CC', line: '#3B455B', pale: '#293247',
    blue: '#9DBBFF', rose: '#FFA6B7',
  } : {
    page: PALETTE.page, surface: PALETTE.white, ink: PALETTE.ink,
    muted: PALETTE.muted, line: PALETTE.line, pale: PALETTE.paleBlue,
    blue: PALETTE.blue, rose: PALETTE.rose,
  };

  const cartCount = cart.reduce((sum, row) => sum + row.qty, 0);
  const cartTotal = cart.reduce((sum, row) => sum + row.price * row.qty, 0);

  const filtered = useMemo(() => PRODUCTS.filter((item) => {
    const matchesCategory = category === 'All' || item.category === category;
    const matchesQuery = item.name.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [category, query]);

  const addToCart = (item) => {
    setCart((current) => {
      const found = current.find((row) => row.id === item.id);
      if (found) return current.map((row) => row.id === item.id ? { ...row, qty: row.qty + 1 } : row);
      return [...current, { ...item, qty: 1 }];
    });
    setSelected(null);
    Alert.alert('Added to bag', item.name + ' was added to your demo cart.');
  };

  const changeQty = (id, delta) => setCart((current) =>
    current.map((row) => row.id === id ? { ...row, qty: row.qty + delta } : row)
      .filter((row) => row.qty > 0)
  );

  const checkout = () => {
    if (!cart.length) return;
    const ref = 'UW-' + Math.floor(100000 + Math.random() * 900000);
    setOrders((current) => [{ id: ref, date: 'Just now', total: cartTotal, status: 'Demo order' }, ...current]);
    setCart([]);
    setTab('Orders');
    Alert.alert('Demo order placed', 'Reference: ' + ref + '\nThis is a UI-only preview. No real order was sent.');
  };

  const screenStyle = [styles.screen, { backgroundColor: theme.page }];
  const cardStyle = { backgroundColor: theme.surface, borderColor: theme.line };
  const textStyle = { color: theme.ink };
  const mutedStyle = { color: theme.muted };

  const openShop = (nextCategory = 'All') => {
    setCategory(nextCategory);
    setQuery('');
    setSelected(null);
    setTab('Shop');
  };

  const renderHome = () => (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
      <View style={styles.topBar}>
        <Brand dark={dark} />
        <Pressable onPress={() => setTab('Cart')} style={[styles.bagButton, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <Text style={{ fontSize: 20 }}>♧</Text>
          {cartCount > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{cartCount}</Text></View> : null}
        </Pressable>
      </View>

      <View style={styles.greetingRow}>
        <View>
          <Text style={[styles.eyebrow, { color: theme.rose }]}>YOUR CAMPUS. YOUR STYLE.</Text>
          <Text style={[styles.greeting, textStyle]}>Hello, Student.</Text>
          <Text style={[styles.subGreeting, mutedStyle]}>Ready for a fresh campus look?</Text>
        </View>
        <View style={styles.avatar}><Text style={{ fontSize: 22 }}>🎓</Text></View>
      </View>

      <View style={styles.hero}>
        <View style={styles.heroCopy}>
          <View style={styles.heroPill}><Text style={styles.heroPillText}>NEW ERA UNIVERSITY</Text></View>
          <Text style={styles.heroTitle}>Campus essentials, made simple.</Text>
          <Text style={styles.heroBody}>Find your uniform. Find your fit. Get ready for campus.</Text>
          <Pressable style={styles.heroButton} onPress={() => openShop()}>
            <Text style={styles.heroButtonText}>Explore collection  →</Text>
          </Pressable>
        </View>
        <View style={styles.heroVisual}>
          <View style={styles.heroCircle}><Text style={{ fontSize: 76 }}>🎒</Text></View>
          <View style={styles.heroSpark}><Text style={{ color: PALETTE.deepBlue, fontSize: 18 }}>✦</Text></View>
        </View>
        <View style={styles.heroDecoration} />
      </View>

      <SectionHeading title="Shop by category" action="View all" onAction={() => openShop()} />
      <View style={styles.categoryGrid}>
        {[
          { name: 'College', icon: '🏛️', color: '#EAF0FF' },
          { name: 'Senior High', icon: '📚', color: '#FCEEF1' },
          { name: 'PE & Sports', icon: '⚽', color: '#FFF3E8' },
        ].map((item) => (
          <Pressable key={item.name} onPress={() => openShop(item.name)} style={[styles.categoryTile, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <View style={[styles.categoryIcon, { backgroundColor: item.color }]}><Text style={{ fontSize: 24 }}>{item.icon}</Text></View>
            <Text style={[styles.categoryName, textStyle]}>{item.name}</Text>
            <Text style={[styles.categoryArrow, mutedStyle]}>Explore  →</Text>
          </Pressable>
        ))}
      </View>

      <SectionHeading title="Popular right now" action="Shop all" onAction={() => openShop()} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 12 }}>
        {PRODUCTS.slice(0, 4).map((item) => <ProductCard key={item.id} item={item} compact onPress={() => setSelected(item)} />)}
      </ScrollView>

      <View style={[styles.noteCard, { backgroundColor: theme.pale }]}>
        <Text style={{ fontSize: 22 }}>📏</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.noteTitle, textStyle]}>Not sure about your size?</Text>
          <Text style={[styles.noteBody, mutedStyle]}>Check the size guide before choosing your uniform.</Text>
        </View>
        <Pressable onPress={() => Alert.alert('Size guide', 'Choose the size printed for your item. For the best fit, confirm sizing at the campus uniform counter.')}><Text style={[styles.linkText, { color: theme.blue }]}>View</Text></Pressable>
      </View>
    </ScrollView>
  );

  const renderShop = () => (
    <View style={screenStyle}>
      <View style={styles.pageHeader}>
        <View><Text style={[styles.pageTitle, textStyle]}>Shop uniforms</Text><Text style={[styles.pageSubtitle, mutedStyle]}>Find the right fit for your school day.</Text></View>
        <Pressable onPress={() => setTab('Cart')} style={[styles.bagButton, { backgroundColor: theme.surface, borderColor: theme.line }]}><Text style={{ fontSize: 20 }}>♧</Text>{cartCount > 0 ? <View style={styles.badge}><Text style={styles.badgeText}>{cartCount}</Text></View> : null}</Pressable>
      </View>
      <View style={[styles.searchBox, { backgroundColor: theme.surface, borderColor: theme.line }]}>
        <Text style={{ fontSize: 17, marginRight: 9 }}>⌕</Text>
        <TextInput value={query} onChangeText={setQuery} placeholder="Search uniforms..." placeholderTextColor={theme.muted} style={[styles.searchInput, textStyle]} />
        {query ? <Pressable onPress={() => setQuery('')}><Text style={mutedStyle}>✕</Text></Pressable> : null}
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        {CATEGORIES.map((name) => <Pressable key={name} onPress={() => setCategory(name)} style={[styles.chip, { backgroundColor: category === name ? theme.blue : theme.surface, borderColor: category === name ? theme.blue : theme.line }]}><Text style={{ color: category === name ? '#FFFFFF' : theme.muted, fontWeight: '700', fontSize: 12 }}>{name}</Text></Pressable>)}
      </ScrollView>
      <View style={styles.resultRow}><Text style={[styles.resultText, mutedStyle]}>{filtered.length} items</Text><Text style={[styles.resultText, mutedStyle]}>Campus collection</Text></View>
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        numColumns={2}
        columnWrapperStyle={{ gap: 12 }}
        contentContainerStyle={{ paddingBottom: 26 }}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={<Text style={[styles.emptyText, mutedStyle]}>No uniforms found. Try another search.</Text>}
        renderItem={({ item }) => <View style={{ flex: 1, marginBottom: 12 }}><ProductCard item={item} onPress={() => setSelected(item)} /></View>}
      />
    </View>
  );

  const renderCart = () => (
    <View style={screenStyle}>
      <View style={styles.pageHeader}><View><Text style={[styles.pageTitle, textStyle]}>Your bag</Text><Text style={[styles.pageSubtitle, mutedStyle]}>{cartCount} items in your bag</Text></View></View>
      {cart.length === 0 ? (
        <View style={styles.emptyState}><Text style={{ fontSize: 54 }}>🛍️</Text><Text style={[styles.emptyTitle, textStyle]}>Your bag is waiting</Text><Text style={[styles.emptyDescription, mutedStyle]}>Explore the collection and add your campus essentials.</Text><Pressable onPress={() => setTab('Shop')} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Explore uniforms</Text></Pressable></View>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ paddingBottom: 16 }}>
            {cart.map((item) => <View key={item.id} style={[styles.cartRow, cardStyle]}><ProductArt item={item} /><View style={{ flex: 1 }}><Text style={[styles.productName, textStyle]}>{item.name}</Text><Text style={[styles.cartMeta, mutedStyle]}>Demo size · Campus pickup</Text><Text style={[styles.productPrice, { color: theme.blue }]}>{money(item.price)}</Text><View style={styles.quantityRow}><Pressable onPress={() => changeQty(item.id, -1)} style={[styles.qtyButton, { borderColor: theme.line }]}><Text style={textStyle}>−</Text></Pressable><Text style={[styles.qtyText, textStyle]}>{item.qty}</Text><Pressable onPress={() => changeQty(item.id, 1)} style={[styles.qtyButton, { borderColor: theme.line }]}><Text style={textStyle}>＋</Text></Pressable></View></View></View>)}
          </ScrollView>
          <View style={[styles.checkoutPanel, cardStyle]}><View style={styles.totalRow}><Text style={[styles.totalLabel, mutedStyle]}>Estimated total</Text><Text style={[styles.totalValue, textStyle]}>{money(cartTotal)}</Text></View><Text style={[styles.cartMeta, mutedStyle]}>Demo prices only · no payment will be processed</Text><Pressable onPress={checkout} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Continue to demo checkout  →</Text></Pressable></View>
        </>
      )}
    </View>
  );

  const renderOrders = () => (
    <View style={screenStyle}>
      <View style={styles.pageHeader}><View><Text style={[styles.pageTitle, textStyle]}>My orders</Text><Text style={[styles.pageSubtitle, mutedStyle]}>Keep track of your campus pickups.</Text></View></View>
      {orders.length === 0 ? <View style={styles.emptyState}><Text style={{ fontSize: 52 }}>📦</Text><Text style={[styles.emptyTitle, textStyle]}>No orders yet</Text><Text style={[styles.emptyDescription, mutedStyle]}>Your order history will appear here after a demo checkout.</Text><Pressable onPress={() => setTab('Shop')} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Start shopping</Text></Pressable></View> :
        <ScrollView>{orders.map((order) => <View key={order.id} style={[styles.orderCard, cardStyle]}><View style={styles.orderTop}><Text style={[styles.orderRef, { color: theme.blue }]}>{order.id}</Text><Text style={styles.statusPill}>{order.status}</Text></View><Text style={[styles.cartMeta, mutedStyle]}>{order.date}</Text><View style={styles.totalRow}><Text style={[styles.totalLabel, mutedStyle]}>Demo total</Text><Text style={[styles.totalValue, textStyle]}>{money(order.total)}</Text></View></View>)}</ScrollView>}
    </View>
  );

  const renderSettings = () => (
    <ScrollView style={screenStyle} contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageHeader}><View><Text style={[styles.pageTitle, textStyle]}>Settings</Text><Text style={[styles.pageSubtitle, mutedStyle]}>Make UniWear yours.</Text></View></View>
      <View style={[styles.profileCard, cardStyle]}><View style={styles.profileAvatar}><Text style={{ fontSize: 26 }}>🎓</Text></View><View style={{ flex: 1 }}><Text style={[styles.profileName, textStyle]}>Student preview</Text><Text style={[styles.cartMeta, mutedStyle]}>Expo Snack demo account</Text></View><Text style={{ color: theme.blue, fontWeight: '800' }}>DEMO</Text></View>
      <Text style={[styles.settingsLabel, mutedStyle]}>PREFERENCES</Text>
      <Pressable onPress={() => setDark(!dark)} style={[styles.settingRow, cardStyle]}><Text style={{ fontSize: 21 }}>◐</Text><View style={{ flex: 1 }}><Text style={[styles.settingTitle, textStyle]}>Dark mode</Text><Text style={[styles.cartMeta, mutedStyle]}>{dark ? 'Dark appearance enabled' : 'Light appearance enabled'}</Text></View><View style={[styles.toggle, dark && styles.toggleOn]}><View style={[styles.toggleKnob, dark && styles.toggleKnobOn]} /></View></Pressable>
      <Pressable onPress={() => Alert.alert('Size guide', 'Choose the size printed for your item. Confirm fit and availability at the campus uniform counter.')} style={[styles.settingRow, cardStyle]}><Text style={{ fontSize: 21 }}>📏</Text><View style={{ flex: 1 }}><Text style={[styles.settingTitle, textStyle]}>Size selection guide</Text><Text style={[styles.cartMeta, mutedStyle]}>Tips for choosing the right size</Text></View><Text style={[styles.chevron, mutedStyle]}>›</Text></Pressable>
      <View style={[styles.aboutCard, { backgroundColor: theme.pale }]}><Text style={[styles.noteTitle, textStyle]}>About this prototype</Text><Text style={[styles.noteBody, mutedStyle]}>This Snack build demonstrates UniWear's redesigned interface. Sign-in, live catalog, order submission and account data are intentionally disabled.</Text></View>
    </ScrollView>
  );

  const renderScreen = () => {
    if (tab === 'Shop') return renderShop();
    if (tab === 'Cart') return renderCart();
    if (tab === 'Orders') return renderOrders();
    if (tab === 'Settings') return renderSettings();
    return renderHome();
  };

  return (
    <View style={[styles.app, { backgroundColor: theme.page }]}>
      <StatusBar barStyle={dark ? 'light-content' : 'dark-content'} />
      {renderScreen()}
      {tab !== 'Cart' && (
        <View style={[styles.tabBar, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          {[
            ['Home', '⌂'], ['Shop', '▦'], ['Cart', '♧'], ['Orders', '▤'], ['Settings', '⚙'],
          ].map(([name, icon]) => (
            <Pressable key={name} onPress={() => setTab(name)} style={styles.tabItem}>
              <View style={[styles.tabIconWrap, tab === name && { backgroundColor: theme.pale }]}><Text style={{ fontSize: 19, color: tab === name ? theme.blue : theme.muted }}>{icon}</Text>{name === 'Cart' && cartCount > 0 ? <View style={styles.tabBadge} /> : null}</View>
              <Text style={{ color: tab === name ? theme.blue : theme.muted, fontSize: 10, fontWeight: tab === name ? '800' : '600' }}>{name}</Text>
            </Pressable>
          ))}
        </View>
      )}

      {selected ? (
        <View style={styles.modalBackdrop}>
          <View style={[styles.productModal, { backgroundColor: theme.surface }]}>
            <View style={styles.modalTop}><Text style={[styles.modalEyebrow, { color: theme.rose }]}>{selected.category.toUpperCase()}</Text><Pressable onPress={() => setSelected(null)} style={styles.closeButton}><Text style={{ fontSize: 20, color: theme.ink }}>×</Text></Pressable></View>
            <ProductArt item={selected} large />
            <Text style={[styles.modalTitle, textStyle]}>{selected.name}</Text>
            <Text style={[styles.modalDescription, mutedStyle]}>{selected.detail}</Text>
            <View style={styles.totalRow}><Text style={[styles.totalLabel, mutedStyle]}>Demo price</Text><Text style={[styles.totalValue, { color: theme.blue }]}>{money(selected.price)}</Text></View>
            <Text style={[styles.cartMeta, mutedStyle]}>Size selection and availability are illustrative in this prototype.</Text>
            <Pressable onPress={() => addToCart(selected)} style={styles.primaryButton}><Text style={styles.primaryButtonText}>Add to bag  →</Text></Pressable>
          </View>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  app: { flex: 1 },
  screen: { flex: 1, paddingHorizontal: 18, paddingTop: 16 },
  scrollContent: { paddingBottom: 24 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 25 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  brandMark: { width: 34, height: 34, borderRadius: 11, backgroundColor: PALETTE.blue, alignItems: 'center', justifyContent: 'center' },
  brandMarkText: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },
  brandName: { color: PALETTE.ink, fontSize: 23, fontWeight: '900', letterSpacing: -0.9 },
  bagButton: { width: 43, height: 43, borderRadius: 14, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', top: -4, right: -4, width: 17, height: 17, borderRadius: 9, backgroundColor: PALETTE.rose, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 },
  eyebrow: { fontSize: 9, letterSpacing: 1.5, fontWeight: '900', marginBottom: 6 },
  greeting: { fontSize: 25, fontWeight: '900', letterSpacing: -0.8 },
  subGreeting: { fontSize: 12, marginTop: 4 },
  avatar: { width: 47, height: 47, borderRadius: 17, backgroundColor: '#EAF0FF', alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 226, borderRadius: 25, backgroundColor: PALETTE.blue, padding: 20, overflow: 'hidden', flexDirection: 'row', marginBottom: 28 },
  heroCopy: { flex: 1.25, zIndex: 2 },
  heroPill: { alignSelf: 'flex-start', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 7, backgroundColor: 'rgba(255,255,255,0.18)' },
  heroPillText: { color: '#FFFFFF', fontSize: 8, fontWeight: '900', letterSpacing: 1 },
  heroTitle: { color: '#FFFFFF', fontSize: 24, lineHeight: 29, fontWeight: '900', letterSpacing: -0.7, marginTop: 12 },
  heroBody: { color: '#E7EEFF', fontSize: 10, lineHeight: 16, marginTop: 7, maxWidth: 190 },
  heroButton: { alignSelf: 'flex-start', backgroundColor: '#FFFFFF', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginTop: 15 },
  heroButtonText: { color: PALETTE.deepBlue, fontSize: 10, fontWeight: '900' },
  heroVisual: { flex: 0.8, alignItems: 'center', justifyContent: 'center', marginRight: -8 },
  heroCircle: { width: 126, height: 126, borderRadius: 63, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  heroSpark: { position: 'absolute', top: 18, right: 2, width: 31, height: 31, borderRadius: 11, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  heroDecoration: { position: 'absolute', width: 190, height: 190, borderRadius: 95, borderWidth: 1, borderColor: 'rgba(255,255,255,0.18)', right: -88, bottom: -116 },
  sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13, marginTop: 2 },
  sectionTitle: { color: PALETTE.ink, fontSize: 17, fontWeight: '900', letterSpacing: -0.4 },
  linkText: { color: PALETTE.blue, fontSize: 11, fontWeight: '800' },
  categoryGrid: { flexDirection: 'row', gap: 9, marginBottom: 26 },
  categoryTile: { flex: 1, borderWidth: 1, borderRadius: 17, padding: 10, minHeight: 116 },
  categoryIcon: { width: 39, height: 39, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  categoryName: { fontSize: 11, fontWeight: '900' },
  categoryArrow: { fontSize: 9, marginTop: 4 },
  productCard: { flex: 1, borderRadius: 17, overflow: 'hidden', backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: PALETTE.line, marginBottom: 3 },
  productCardCompact: { width: 164, marginRight: 11 },
  productArt: { height: 128, alignItems: 'center', justifyContent: 'center', position: 'relative', borderRadius: 13, margin: 8, overflow: 'hidden' },
  productArtLarge: { height: 215, margin: 0, borderRadius: 18, marginBottom: 18 },
  artTag: { position: 'absolute', bottom: 7, left: 7, backgroundColor: 'rgba(255,255,255,0.9)', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 3 },
  artTagText: { color: PALETTE.muted, fontSize: 7, fontWeight: '900', letterSpacing: 0.8 },
  productInfo: { paddingHorizontal: 11, paddingBottom: 12 },
  productTag: { color: PALETTE.rose, fontSize: 8, fontWeight: '900', letterSpacing: 0.8, marginBottom: 5 },
  productName: { color: PALETTE.ink, fontSize: 12, lineHeight: 16, fontWeight: '800', minHeight: 31 },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  productPrice: { color: PALETTE.blue, fontSize: 13, fontWeight: '900' },
  addCircle: { width: 25, height: 25, borderRadius: 9, backgroundColor: PALETTE.paleBlue, alignItems: 'center', justifyContent: 'center' },
  addCircleText: { color: PALETTE.blue, fontSize: 17, fontWeight: '700', marginTop: -2 },
  noteCard: { borderRadius: 16, padding: 14, flexDirection: 'row', alignItems: 'center', gap: 11, marginTop: 15 },
  noteTitle: { color: PALETTE.ink, fontSize: 12, fontWeight: '900' },
  noteBody: { color: PALETTE.muted, fontSize: 10, lineHeight: 15, marginTop: 3 },
  pageHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  pageTitle: { color: PALETTE.ink, fontSize: 27, fontWeight: '900', letterSpacing: -0.8 },
  pageSubtitle: { color: PALETTE.muted, fontSize: 11, marginTop: 5 },
  searchBox: { height: 47, borderRadius: 14, borderWidth: 1, paddingHorizontal: 13, flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  searchInput: { flex: 1, fontSize: 12, paddingVertical: 0 },
  chipRow: { gap: 8, paddingBottom: 14 },
  chip: { borderWidth: 1, borderRadius: 11, paddingHorizontal: 13, paddingVertical: 9 },
  resultRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10 },
  resultText: { fontSize: 10, fontWeight: '700' },
  emptyText: { textAlign: 'center', marginTop: 35, fontSize: 12 },
  tabBar: { height: 67, borderTopWidth: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', paddingBottom: 4 },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabIconWrap: { minWidth: 43, height: 31, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  tabBadge: { position: 'absolute', top: 2, right: 8, width: 7, height: 7, borderRadius: 4, backgroundColor: PALETTE.rose },
  emptyState: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 26 },
  emptyTitle: { color: PALETTE.ink, fontSize: 19, fontWeight: '900', marginTop: 13 },
  emptyDescription: { color: PALETTE.muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 7, marginBottom: 19 },
  primaryButton: { backgroundColor: PALETTE.blue, borderRadius: 13, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  cartRow: { borderWidth: 1, borderRadius: 17, padding: 10, flexDirection: 'row', gap: 11, marginBottom: 11 },
  cartMeta: { color: PALETTE.muted, fontSize: 10, marginTop: 4 },
  quantityRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 9 },
  qtyButton: { width: 26, height: 26, borderRadius: 8, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  qtyText: { fontSize: 11, fontWeight: '800' },
  checkoutPanel: { borderWidth: 1, borderRadius: 18, padding: 15, marginBottom: 12 },
  totalRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 9 },
  totalLabel: { color: PALETTE.muted, fontSize: 12, fontWeight: '700' },
  totalValue: { color: PALETTE.ink, fontSize: 19, fontWeight: '900' },
  orderCard: { borderWidth: 1, borderRadius: 17, padding: 16, marginBottom: 11 },
  orderTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  orderRef: { fontSize: 12, fontWeight: '900' },
  statusPill: { backgroundColor: '#FFF0F3', color: '#B63D59', overflow: 'hidden', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 5, fontSize: 9, fontWeight: '900' },
  profileCard: { borderWidth: 1, borderRadius: 17, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 24 },
  profileAvatar: { width: 47, height: 47, borderRadius: 16, backgroundColor: PALETTE.paleBlue, alignItems: 'center', justifyContent: 'center' },
  profileName: { color: PALETTE.ink, fontSize: 13, fontWeight: '900' },
  settingsLabel: { color: PALETTE.muted, fontSize: 10, fontWeight: '900', letterSpacing: 1.2, marginBottom: 9 },
  settingRow: { borderWidth: 1, borderRadius: 16, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 9 },
  settingTitle: { color: PALETTE.ink, fontSize: 12, fontWeight: '900' },
  toggle: { width: 42, height: 24, borderRadius: 12, backgroundColor: '#D8DFEB', padding: 3, justifyContent: 'center' },
  toggleOn: { backgroundColor: PALETTE.blue, alignItems: 'flex-end' },
  toggleKnob: { width: 18, height: 18, borderRadius: 9, backgroundColor: '#FFFFFF' },
  toggleKnobOn: { backgroundColor: '#FFFFFF' },
  chevron: { fontSize: 24 },
  aboutCard: { borderRadius: 16, padding: 15, marginTop: 15 },
  modalBackdrop: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, backgroundColor: 'rgba(13,20,35,0.48)', justifyContent: 'flex-end', padding: 12 },
  productModal: { borderRadius: 25, padding: 17, paddingBottom: 22 },
  modalTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  modalEyebrow: { fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
  closeButton: { width: 31, height: 31, borderRadius: 10, backgroundColor: '#F1F3F8', alignItems: 'center', justifyContent: 'center' },
  modalTitle: { color: PALETTE.ink, fontSize: 20, fontWeight: '900' },
  modalDescription: { color: PALETTE.muted, fontSize: 12, marginTop: 6, marginBottom: 9 },
});
