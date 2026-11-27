import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import MarketplaceScreen from '../screens/marketplace/MarketplaceScreen';
import GearDetailScreen from '../screens/marketplace/GearDetailScreen';
import SearchScreen from '../screens/booking/SearchScreen';
import SelectionScreen from '../screens/booking/SelectionScreen';
import BookingConfirm from '../screens/booking/BookingConfirm';
import MyBookingsScreen from '../screens/booking/MyBookingsScreen';
import LogisticsMarketplace from '../screens/logistics/LogisticsMarketplace';
import TrackingScreen from '../screens/logistics/TrackingScreen';
import ManufacturerPortal from '../screens/manufacturer/ManufacturerPortal';
import CampaignListScreen from '../screens/manufacturer/campaigns/CampaignListScreen';
import CampaignDetailScreen from '../screens/manufacturer/campaigns/CampaignDetailScreen';
import AddGearScreen from '../screens/manufacturer/AddGearScreen';
import LoginScreen from '../screens/auth/LoginScreen';
import RegisterScreen from '../screens/auth/RegisterScreen';

const Stack = createStackNavigator();

const AppNavigator = () => {
  return (
    <NavigationContainer>
      <Stack.Navigator
        id="root"
        screenOptions={{
          headerStyle: {
            backgroundColor: '#fff',
          },
          headerTintColor: '#000',
          headerTitleStyle: {
            fontWeight: 'bold',
            fontSize: 18,
          },
        }}
      >
        <Stack.Screen 
          name="Marketplace" 
          component={MarketplaceScreen} 
          options={{ title: 'Explore Gear' }}
        />
        <Stack.Screen 
          name="GearDetail" 
          component={GearDetailScreen} 
          options={{ title: 'Gear Details' }}
        />
        <Stack.Screen 
          name="Selection" 
          component={SelectionScreen} 
          options={{ title: 'Select Options' }}
        />
        <Stack.Screen 
          name="BookingConfirm" 
          component={BookingConfirm} 
          options={{ title: 'Confirm Booking' }}
        />
        <Stack.Screen 
          name="MyBookings" 
          component={MyBookingsScreen} 
          options={{ title: 'My Bookings' }}
        />
        <Stack.Screen 
          name="Search" 
          component={SearchScreen} 
          options={{ title: 'Find Adventure Gear' }}
        />
        <Stack.Screen 
          name="Logistics" 
          component={LogisticsMarketplace} 
          options={{ title: 'Logistics Marketplace' }}
        />
        <Stack.Screen 
          name="Tracking" 
          component={TrackingScreen} 
          options={{ title: 'Live Tracking' }}
        />
        <Stack.Screen 
          name="ManufacturerPortal" 
          component={ManufacturerPortal} 
          options={{ title: 'Manufacturer Portal' }}
        />
        <Stack.Screen 
          name="AddGear" 
          component={AddGearScreen} 
          options={{ title: 'Add Listing' }}
        />
        <Stack.Screen 
          name="CampaignList" 
          component={CampaignListScreen} 
          options={{ title: 'Campaigns' }}
        />
        <Stack.Screen 
          name="CampaignDetail" 
          component={CampaignDetailScreen} 
          options={{ title: 'Campaign Details' }}
        />
        <Stack.Screen 
          name="Login" 
          component={LoginScreen} 
          options={{ title: 'Sign In' }}
        />
        <Stack.Screen 
          name="Register" 
          component={RegisterScreen} 
          options={{ title: 'Create Account' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
