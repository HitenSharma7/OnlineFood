
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Alert,
} from "react-native";

const foods = [
  { id: "burger", name: "Burger", price: 150 },
  { id: "pizza", name: "Pizza", price: 300 },
  { id: "pasta", name: "Pasta", price: 250 },
  { id: "biryani", name: "Biryani", price: 200 },
  { id: "butternaan", name: "Butter Naan", price: 50 },
  {id:"kadahipaneer", name:"Kadahi Paneer", price:250},
  {id:"soup", name:"Tomato Soup", price:80}
];

const addons = [
  { id: "cheese", name: "Extra Cheese", price: 50 },
  { id: "drink", name: "Cold Drink", price: 60 },
  { id: "dessert", name: "Dessert", price: 50 },
];

const deliveries = [
  { id: "standard", name: "Standard Delivery", price: 60 },
  { id: "express", name: "Rapid Express Delivery", price: 100 },
  { id: "pickup", name: "Pickup", price: 0 },
];

export default function App() {
  const [customer, setCustomer] = useState({
    name: "",
    phone: "",
    address: "",
  });

  const [quantities, setQuantities] = useState({
    burger: 0,
    pizza: 0,
    pasta: 0,
    biryani: 0,
    butternaan:0,
    kadahipaneer:0,
    soup:0,
  });

  const [selectedAddons, setSelectedAddons] = useState<string[]>([]);
  const [delivery, setDelivery] = useState("standard");
  const [orders, setOrders] = useState<any[]>([]);

  const totalQuantity = Object.values(quantities).reduce(
    (sum, value) => sum + value,
    0
  );

  const itemAmount = foods.reduce(
    (sum, food) =>
      sum + food.price * quantities[food.id as keyof typeof quantities],
    0
  );

  const addonAmount =
    addons
      .filter((addon) => selectedAddons.includes(addon.id))
      .reduce((sum, addon) => sum + addon.price, 0) *
    totalQuantity;

  const subtotal = itemAmount + addonAmount;

  const discount =
    subtotal >= 1000 && subtotal <= 5000
      ? subtotal * 0.1
      : subtotal > 5000
      ? subtotal * 0.15
      : 0;

  const tax = (subtotal - discount) * 0.18;

  const deliveryCharge =
    deliveries.find((d) => d.id === delivery)?.price || 0;

  const total = subtotal - discount + tax + deliveryCharge;

  const updateQuantity = (id: string, change: number) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: Math.max(0, prev[id as keyof typeof prev] + change),
    }));
  };

  const toggleAddon = (id: string) => {
    setSelectedAddons((prev) =>
      prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id]
    );
  };

  const placeOrder = () => {
    if (!customer.name.trim() || !customer.phone.trim()) {
      Alert.alert("Missing Details", "Enter customer name and phone.");
      return;
    }

    if (!/^\d{10}$/.test(customer.phone)) {
      Alert.alert("Invalid Phone", "Enter a valid 10-digit phone number.");
      return;
    }

    if (totalQuantity === 0) {
      Alert.alert("Empty Cart", "Please select at least one food item.");
      return;
    }

    if (delivery !== "pickup" && !customer.address.trim()) {
      Alert.alert("Missing Address", "Enter your delivery address.");
      return;
    }

    const newOrder = {
      id: Date.now(),
      customer: { ...customer },
      items: foods
        .filter(
          (food) =>
            quantities[food.id as keyof typeof quantities] > 0
        )
        .map((food) => ({
          name: food.name,
          quantity: quantities[food.id as keyof typeof quantities],
        })),
      subtotal,
      discount,
      tax,
      deliveryCharge,
      total,
      delivery,
      status: "Pending",
      date: new Date().toLocaleString(),
    };

    setOrders((prev) => [newOrder, ...prev]);

    setQuantities({
      burger: 0,
      pizza: 0,
      pasta: 0,
      biryani: 0,
      kadahipaneer:0,
      butternaan:0,
      soup:0,
    });

    setSelectedAddons([]);

    Alert.alert(
      "Order Placed!",
      `Your order total is ₹${total.toFixed(2)}`
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>

        <Text style={styles.heading}>Foodie Express 🍔</Text>
        <Text style={styles.subtitle}>
          Online Food Ordering System
        </Text>

        {/* CUSTOMER DETAILS */}
        <Text style={styles.section}>Customer Details</Text>

        <TextInput
          style={styles.input}
          placeholder="Customer Name"
          value={customer.name}
          onChangeText={(text) =>
            setCustomer({ ...customer, name: text })
          }
        />

        <TextInput
          style={styles.input}
          placeholder="Phone Number"
          keyboardType="phone-pad"
          maxLength={10}
          value={customer.phone}
          onChangeText={(text) =>
            setCustomer({ ...customer, phone: text })
          }
        />

        <TextInput
          style={styles.input}
          placeholder="Delivery Address"
          value={customer.address}
          onChangeText={(text) =>
            setCustomer({ ...customer, address: text })
          }
        />

        {/* FOOD MENU */}
        <Text style={styles.section}>Select Food Items</Text>

        {foods.map((food) => (
          <View style={styles.item} key={food.id}>
            <View>
              <Text style={styles.itemName}>{food.name}</Text>
              <Text style={styles.price}>₹{food.price}</Text>
            </View>

            <View style={styles.quantity}>
              <TouchableOpacity
                style={styles.counter}
                onPress={() => updateQuantity(food.id, -1)}
              >
                <Text style={styles.counterText}>−</Text>
              </TouchableOpacity>

              <Text style={styles.qtyText}>
                {quantities[food.id as keyof typeof quantities]}
              </Text>

              <TouchableOpacity
                style={styles.counter}
                onPress={() => updateQuantity(food.id, 1)}
              >
                <Text style={styles.counterText}>+</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {/* ADDONS */}
        <Text style={styles.section}>Add-ons</Text>

        {addons.map((addon) => {
          const selected = selectedAddons.includes(addon.id);

          return (
            <TouchableOpacity
              key={addon.id}
              style={styles.option}
              onPress={() => toggleAddon(addon.id)}
            >
              <Text style={styles.optionText}>
                {selected ? "☑" : "☐"} {addon.name}
              </Text>
              <Text>₹{addon.price}</Text>
            </TouchableOpacity>
          );
        })}

        {/* DELIVERY */}
        <Text style={styles.section}>Delivery Option</Text>

        {deliveries.map((option) => (
          <TouchableOpacity
            key={option.id}
            style={[
              styles.option,
              delivery === option.id && styles.selected,
            ]}
            onPress={() => setDelivery(option.id)}
          >
            <Text style={styles.optionText}>
              {delivery === option.id ? "🔘" : "⚪"} {option.name}
            </Text>
            <Text>₹{option.price}</Text>
          </TouchableOpacity>
        ))}

        {/* BILLING */}
        <Text style={styles.section}>Order Summary</Text>

        <View style={styles.bill}>
          <BillRow label="Food Amount" value={itemAmount} />
          <BillRow label="Add-ons" value={addonAmount} />
          <BillRow label="Subtotal" value={subtotal} />
          <BillRow label="Discount" value={-discount} />
          <BillRow label="Tax (18%)" value={tax} />
          <BillRow label="Delivery Charge" value={deliveryCharge} />

          <View style={styles.divider} />

          <View style={styles.totalRow}>
            <Text style={styles.totalText}>Grand Total</Text>
            <Text style={styles.totalText}>
              ₹{total.toFixed(2)}
            </Text>
          </View>
        </View>

        {/* PLACE ORDER */}
        <TouchableOpacity
          style={styles.button}
          onPress={placeOrder}
        >
          <Text style={styles.buttonText}>Place Order</Text>
        </TouchableOpacity>

        {/* DASHBOARD */}
        <Text style={styles.section}>Dashboard</Text>

        <View style={styles.dashboard}>
          <View style={styles.stat}>
            <Text style={styles.statNumber}>{orders.length}</Text>
            <Text>Total Orders</Text>
          </View>

          <View style={styles.stat}>
            <Text style={styles.statNumber}>
              ₹{orders
                .reduce((sum, order) => sum + order.total, 0)
                .toFixed(0)}
            </Text>
            <Text>Total Revenue</Text>
          </View>
        </View>

        {/* ORDER HISTORY */}
        <Text style={styles.section}>Order History</Text>

        {orders.length === 0 ? (
          <Text style={styles.empty}>
            No orders placed yet.
          </Text>
        ) : (
          orders.map((order) => (
            <View style={styles.history} key={order.id}>
              <Text style={styles.itemName}>
                Order #{String(order.id).slice(-6)}
              </Text>

              <Text>Customer: {order.customer.name}</Text>

              <Text>
                Items: {order.items
                  .map((item: any) =>
                    `${item.name} x ${item.quantity}`
                  )
                  .join(", ")}
              </Text>

              <Text>
                Delivery: {order.delivery}
              </Text>

              <Text style={styles.price}>
                Total: ₹{order.total.toFixed(2)}
              </Text>

              <Text style={{ color: "orange" }}>
                Status: {order.status}
              </Text>

              <Text style={styles.date}>{order.date}</Text>
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

function BillRow({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <View style={styles.billRow}>
      <Text>{label}</Text>
      <Text>
        ₹{value.toFixed(2)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6FA",
  },
  content: {
    padding: 20,
    paddingBottom: 50,
  },
  heading: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#E85D04",
  },
  subtitle: {
    color: "#777",
    marginBottom: 20,
  },
  section: {
    fontSize: 20,
    fontWeight: "bold",
    marginTop: 24,
    marginBottom: 12,
    color: "#222",
  },
  input: {
    backgroundColor: "#fff",
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  item: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 12,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  itemName: {
    fontSize: 16,
    fontWeight: "bold",
  },
  price: {
    color: "#E85D04",
    fontWeight: "bold",
    marginTop: 5,
  },
  quantity: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  counter: {
    backgroundColor: "#E85D04",
    width: 32,
    height: 32,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  counterText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
  qtyText: {
    fontSize: 16,
    fontWeight: "bold",
  },
  option: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 15,
    backgroundColor: "#fff",
    borderRadius: 10,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 15,
  },
  selected: {
    borderWidth: 1,
    borderColor: "#E85D04",
  },
  bill: {
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
  },
  billRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: "#ddd",
    marginVertical: 8,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  totalText: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#E85D04",
  },
  button: {
    backgroundColor: "#E85D04",
    padding: 17,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 20,
  },
  buttonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
  dashboard: {
    flexDirection: "row",
    gap: 12,
  },
  stat: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 18,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 23,
    fontWeight: "bold",
    color: "#E85D04",
  },
  history: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
  },
  empty: {
    color: "#888",
    textAlign: "center",
    padding: 20,
  },
  date: {
    color: "#999",
    fontSize: 12,
    marginTop: 8,
  },
});
