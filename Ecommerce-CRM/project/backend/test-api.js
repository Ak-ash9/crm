import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:5000/api';

const testAPI = async () => {
  try {
    console.log('🧪 Testing API endpoints...');

console.log('\n1. Testing server connection...');
    const serverResponse = await fetch('http://localhost:5000/');
    const serverData = await serverResponse.json();
    console.log('✅ Server:', serverData.message);

console.log('\n2. Testing user signup...');
    const signupData = {
      name: 'Test User',
      email: 'testuser@example.com',
      password: 'password123',
      role: 'admin'
    };

    const signupResponse = await fetch(`${BASE_URL}/auth/signup`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(signupData)
    });

    if (signupResponse.ok) {
      const signupResult = await signupResponse.json();
      console.log('✅ Signup successful:', signupResult.message);

      const token = signupResult.token;
      console.log('🔑 Token received:', token ? 'Yes' : 'No');

console.log('\n3. Testing login...');
      const loginResponse = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: signupData.email,
          password: signupData.password
        })
      });

      if (loginResponse.ok) {
        const loginResult = await loginResponse.json();
        console.log('✅ Login successful:', loginResult.message);
        const loginToken = loginResult.token;

console.log('\n4. Testing authenticated request (get users)...');
        const usersResponse = await fetch(`${BASE_URL}/users`, {
          headers: {
            'Authorization': `Bearer ${loginToken}`,
            'Content-Type': 'application/json'
          }
        });

        if (usersResponse.ok) {
          const usersData = await usersResponse.json();
          console.log('✅ Users retrieved:', usersData.data.users.length, 'users');
        } else {
          const errorData = await usersResponse.json();
          console.log('❌ Users request failed:', errorData.message);
        }

console.log('\n5. Testing customer creation...');
        const customerData = {
          name: 'Test Customer',
          email: 'customer@example.com',
          phone: '+1234567890',
          company: 'Test Company',
          status: 'active',
          segment: 'regular',
          region: 'north'
        };

        const customerResponse = await fetch(`${BASE_URL}/customers`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${loginToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(customerData)
        });

        if (customerResponse.ok) {
          const customerResult = await customerResponse.json();
          console.log('✅ Customer created:', customerResult.data.name);

console.log('\n6. Testing order creation...');
          const orderData = {
            customerId: customerResult.data._id,
            items: [{
              productId: 'TEST-001',
              productName: 'Test Product',
              quantity: 2,
              price: 99.99,
              total: 199.98
            }],
            subtotal: 199.98,
            tax: 16.00,
            shipping: 10.00,
            total: 225.98,
            paymentMethod: 'credit_card',
            shippingAddress: {
              street: '123 Test St',
              city: 'Test City',
              state: 'TS',
              zipCode: '12345',
              country: 'Test Country'
            }
          };

          const orderResponse = await fetch(`${BASE_URL}/orders`, {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${loginToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(orderData)
          });

          if (orderResponse.ok) {
            const orderResult = await orderResponse.json();
            console.log('✅ Order created:', orderResult.data.orderNumber);

console.log('\n7. Testing get orders...');
            const getOrdersResponse = await fetch(`${BASE_URL}/orders`, {
              headers: {
                'Authorization': `Bearer ${loginToken}`,
                'Content-Type': 'application/json'
              }
            });

            if (getOrdersResponse.ok) {
              const ordersData = await getOrdersResponse.json();
              console.log('✅ Orders retrieved:', ordersData.data.orders.length, 'orders');
            } else {
              const errorData = await getOrdersResponse.json();
              console.log('❌ Get orders failed:', errorData.message);
            }

          } else {
            const errorData = await orderResponse.json();
            console.log('❌ Order creation failed:', errorData.message);
          }
        } else {
          const errorData = await customerResponse.json();
          console.log('❌ Customer creation failed:', errorData.message);
        }

      } else {
        const loginError = await loginResponse.json();
        console.log('❌ Login failed:', loginError.message);
      }

    } else {
      const signupError = await signupResponse.json();
      console.log('❌ Signup failed:', signupError.message);
    }

    console.log('\n🎉 API testing completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

testAPI();