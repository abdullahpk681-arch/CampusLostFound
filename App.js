
import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ScrollView,
  Alert,
  Image,
  Linking,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [items, setItems] = useState([]);
  const [loaded, setLoaded] = useState(false);

  const [name, setName] = useState('');
  const [category, setCategory] = useState('');
  const [location, setLocation] = useState('');
  const [contactNumber, setContactNumber] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('Lost');
  const [selectedImage, setSelectedImage] = useState(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    loadItems();
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem('campusItems', JSON.stringify(items)).catch(() => {
        Alert.alert('Save Error', 'Unable to save your reports.');
      });
    }
  }, [items, loaded]);

  const loadItems = async () => {
    try {
      const saved = await AsyncStorage.getItem('campusItems');
      if (saved) setItems(JSON.parse(saved));
    } catch (error) {
      Alert.alert('Error', 'Unable to load saved items.');
    } finally {
      setLoaded(true);
    }
  };

  // Open gallery to select an item picture
  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        Alert.alert(
          'Permission needed',
          'Please allow gallery access to select an item picture.'
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        setSelectedImage(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Image Error', 'Unable to open the gallery.');
    }
  };

  // Contact the report owner through WhatsApp
  const contactOnWhatsApp = async (item) => {
    if (!item.contactNumber) {
      Alert.alert(
        'Contact unavailable',
        'Is report ke saath WhatsApp number save nahi hai.'
      );
      return;
    }

    let phone = item.contactNumber.replace(/\D/g, '');

    if (phone.startsWith('0')) {
      phone = '92' + phone.substring(1);
    } else if (phone.length === 10) {
      phone = '92' + phone;
    }

    if (phone.length < 11 || phone.length > 15) {
      Alert.alert('Invalid Number', 'WhatsApp number check karein.');
      return;
    }

    const message = `Assalam-o-Alaikum. I saw your ${item.status} report for "${item.name}" on CampusLostFound. I would like to discuss this item.`;

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;

    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('Error', 'WhatsApp open nahi ho saka.');
    }
  };

  // Add a new lost or found item
  const addItem = () => {
    if (
      !name.trim() ||
      !category.trim() ||
      !location.trim() ||
      !contactNumber.trim()
    ) {
      Alert.alert('Required', 'Please fill all required fields.');
      return;
    }

    const newItem = {
      id: Date.now().toString(),
      name: name.trim(),
      category: category.trim(),
      location: location.trim(),
      contactNumber: contactNumber.trim(),
      description: description.trim(),
      status,
      image: selectedImage,
    };

    setItems(old => [newItem, ...old]);

    setName('');
    setCategory('');
    setLocation('');
    setContactNumber('');
    setDescription('');
    setStatus('Lost');
    setSelectedImage(null);

    setScreen('reports');
  };

  // Delete an item
  const deleteItem = id => {
    Alert.alert('Delete Item', 'Are you sure you want to delete?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => setItems(old => old.filter(i => i.id !== id)),
      },
    ]);
  };

  // Search and filter items
  const filteredItems = items.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter = filter === 'All' || item.status === filter;

    return matchesSearch && matchesFilter;
  });

  if (!loaded) {
    return (
      <View style={styles.container}>
        <Text>Loading saved items...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      {/* HOME SCREEN */}
      {screen === 'home' && (
        <ScrollView>
          <Text style={styles.title}>Campus Lost & Found</Text>

          <Text style={styles.subtitle}>
            Find what you lost, return what you found.
          </Text>

          <View style={styles.welcome}>
            <Text style={styles.heading}>Welcome Student!</Text>
            <Text style={styles.detail}>
              Report lost items and help other students.
            </Text>
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={() => setScreen('add')}
          >
            <Text style={styles.buttonText}>+ Report an Item</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => setScreen('reports')}
          >
            <Text style={styles.buttonText}>My Reports</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.button}
            onPress={() => setScreen('about')}
          >
            <Text style={styles.buttonText}>About App</Text>
          </TouchableOpacity>

          <Text style={styles.heading}>Recent Items</Text>

          {items.slice(0, 3).map(item => (
            <View style={styles.card} key={item.id}>
              {item.image ? (
                <Image
                  source={{ uri: item.image }}
                  style={styles.smallImage}
                />
              ) : null}

              <Text style={styles.itemName}>{item.name}</Text>
              <Text style={styles.detail}>{item.status}</Text>
            </View>
          ))}
        </ScrollView>
      )}

      {/* ADD ITEM SCREEN */}
      {screen === 'add' && (
        <ScrollView>
          <Text style={styles.title}>Report an Item</Text>

          <Text style={styles.label}>Item Name *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter item name"
            value={name}
            onChangeText={setName}
          />

          <Text style={styles.label}>Category *</Text>
          <TextInput
            style={styles.input}
            placeholder="Books, Wallet, ID Card"
            value={category}
            onChangeText={setCategory}
          />

          <Text style={styles.label}>Location *</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter location"
            value={location}
            onChangeText={setLocation}
          />

          <Text style={styles.label}>WhatsApp Number *</Text>
          <TextInput
            style={styles.input}
            placeholder="03XXXXXXXXX"
            value={contactNumber}
            onChangeText={setContactNumber}
            keyboardType="phone-pad"
          />

          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, { height: 90 }]}
            placeholder="Item details"
            multiline
            value={description}
            onChangeText={setDescription}
          />

          <Text style={styles.label}>Item Picture</Text>

          <TouchableOpacity
            style={styles.imageButton}
            onPress={pickImage}
          >
            <Text style={styles.buttonText}>
              {selectedImage
                ? 'Choose Another Picture'
                : 'Choose Picture from Gallery'}
            </Text>
          </TouchableOpacity>

          {selectedImage ? (
            <Image
              source={{ uri: selectedImage }}
              style={styles.previewImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.imageHint}>
              No picture selected (optional).
            </Text>
          )}

          <Text style={styles.label}>Item Status</Text>

          <View style={styles.row}>
            {['Lost', 'Found'].map(value => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.statusButton,
                  status === value && styles.selectedStatus,
                ]}
                onPress={() => setStatus(value)}
              >
                <Text
                  style={[
                    styles.statusText,
                    status === value && { color: 'white' },
                  ]}
                >
                  {value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={styles.button}
            onPress={addItem}
          >
            <Text style={styles.buttonText}>Submit Report</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => setScreen('home')}>
            <Text style={styles.back}>Back to Home</Text>
          </TouchableOpacity>
        </ScrollView>
      )}

      {/* MY REPORTS SCREEN */}
      {screen === 'reports' && (
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>My Reports</Text>

          <TextInput
            style={styles.input}
            placeholder="Search items..."
            value={search}
            onChangeText={setSearch}
          />

          <View style={styles.row}>
            {['All', 'Lost', 'Found'].map(value => (
              <TouchableOpacity
                key={value}
                style={[
                  styles.statusButton,
                  filter === value && styles.selectedStatus,
                ]}
                onPress={() => setFilter(value)}
              >
                <Text
                  style={[
                    styles.statusText,
                    filter === value && { color: 'white' },
                  ]}
                >
                  {value}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <FlatList
            data={filteredItems}
            keyExtractor={item => item.id}
            ListEmptyComponent={
              <Text style={styles.empty}>No items found.</Text>
            }
            renderItem={({ item }) => (
              <View style={styles.card}>
                {item.image ? (
                  <Image
                    source={{ uri: item.image }}
                    style={styles.reportImage}
                    resizeMode="cover"
                  />
                ) : null}

                <Text style={styles.itemName}>{item.name}</Text>

                <Text style={styles.detail}>
                  Category: {item.category}
                </Text>

                <Text style={styles.detail}>
                  Location: {item.location}
                </Text>

                <Text style={styles.detail}>
                  Status: {item.status}
                </Text>

                <Text style={styles.detail}>
                  {item.description}
                </Text>

                <TouchableOpacity
                  style={styles.whatsappButton}
                  onPress={() => contactOnWhatsApp(item)}
                >
                  <Text style={styles.buttonText}>
                    Contact on WhatsApp
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteItem(item.id)}
                >
                  <Text style={styles.buttonText}>Delete Item</Text>
                </TouchableOpacity>
              </View>
            )}
          />
        </View>
      )}

      {/* ABOUT SCREEN */}
      {screen === 'about' && (
        <View>
          <Text style={styles.title}>About Our App</Text>

          <Text style={styles.detail}>
            Campus Lost & Found helps students report and find lost
            belongings inside their educational institution.
          </Text>

          <TouchableOpacity
            style={styles.button}
            onPress={() => setScreen('home')}
          >
            <Text style={styles.buttonText}>Back to Home</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* BOTTOM NAVIGATION */}
      <View style={styles.nav}>
        {['home', 'add', 'reports', 'about'].map(value => (
          <TouchableOpacity
            key={value}
            onPress={() => setScreen(value)}
          >
            <Text style={styles.navText}>
              {value === 'home'
                ? 'Home'
                : value === 'add'
                ? 'Add'
                : value === 'reports'
                ? 'Reports'
                : 'About'}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

// APP STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FB',
    padding: 20,
    paddingTop: 55,
  },
  title: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#173B70',
    marginBottom: 10,
  },
  subtitle: {
    color: '#68778C',
    marginBottom: 20,
  },
  welcome: {
    backgroundColor: 'white',
    padding: 22,
    borderRadius: 14,
    marginVertical: 15,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#173B70',
    marginVertical: 12,
  },
  label: {
    fontWeight: 'bold',
    color: '#173B70',
    marginTop: 15,
    marginBottom: 7,
  },
  input: {
    backgroundColor: 'white',
    padding: 14,
    borderRadius: 10,
    marginTop: 12,
    color: '#173B70',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 15,
  },
  statusButton: {
    flex: 1,
    padding: 13,
    backgroundColor: 'white',
    borderRadius: 10,
    alignItems: 'center',
  },
  selectedStatus: {
    backgroundColor: '#173B70',
  },
  statusText: {
    color: '#173B70',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#173B70',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 18,
    marginBottom: 10,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    textAlign: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginVertical: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#173B70',
  },
  detail: {
    color: '#68778C',
    marginTop: 8,
  },
  imageButton: {
    backgroundColor: '#4C78A8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  previewImage: {
    width: '100%',
    height: 190,
    borderRadius: 12,
    marginTop: 12,
  },
  reportImage: {
    width: '100%',
    height: 180,
    borderRadius: 10,
    marginBottom: 12,
    backgroundColor: '#E8EDF5',
  },
  smallImage: {
    width: '100%',
    height: 110,
    borderRadius: 8,
    marginBottom: 10,
  },
  imageHint: {
    color: '#68778C',
    marginTop: 10,
  },
  whatsappButton: {
    backgroundColor: '#25D366',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  deleteButton: {
    backgroundColor: '#D9534F',
    padding: 12,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  empty: {
    textAlign: 'center',
    color: '#68778C',
    marginTop: 30,
  },
  back: {
    textAlign: 'center',
    color: '#173B70',
    margin: 20,
    fontWeight: 'bold',
  },
  nav: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 15,
    borderTopWidth: 1,
    borderColor: '#DCE3EE',
    backgroundColor: 'white',
  },
  navText: {
    color: '#173B70',
    fontWeight: 'bold',
  },
});
