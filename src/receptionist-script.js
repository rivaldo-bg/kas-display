// Function to send order
        function sendOrder() {
            const item = document.getElementById('menuItems').value;
            const quantity = document.getElementById('quantity').value;
            const orderType = document.getElementById('orderType').value;
            const instructions = document.getElementById('instructions').value.trim();
            
            if (!item) {
                showStatus("Please select a menu item!", "error");
                return;
            }
            
            // Create order
            const order = {
                id: Date.now(),
                item: item,
                quantity: parseInt(quantity),
                orderType: orderType,
                instructions: instructions,
                time: new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}),
                date: new Date().toLocaleDateString(),
                status: "pending"
            };
            
            // Get existing orders
            let orders = JSON.parse(localStorage.getItem('kitchenOrders')) || [];
            orders.push(order);
            
            // Save to localStorage
            localStorage.setItem('kitchenOrders', JSON.stringify(orders));
            localStorage.setItem('lastUpdate', Date.now().toString());
            
            // Update recent orders display
            addToRecentOrders(order);
            
            // Play sound
            playNotificationSound();
            
            // Show success message
            showStatus(`✅ Commande envoyée à la cuisine! (${quantity}x ${item})`, "success");
            
            // Clear form
            document.getElementById('menuItems').value = '';
            document.getElementById('instructions').value = '';
            document.getElementById('quantity').value = 1;
            
            // Auto-clear success message after 3 seconds
            setTimeout(() => {
                document.getElementById('statusMessage').style.display = 'none';
            }, 3000);
        }
        
        // Function to add to recent orders list
        function addToRecentOrders(order) {
            const list = document.getElementById('sentOrdersList');
            const div = document.createElement('div');
            div.className = 'order-item';
            
            const orderTypeBadge = order.orderType === 'local' ? 
                '<span class="badge badge-local">Local</span>' : 
                '<span class="badge badge-delivery">A emporter</span>';
            
            div.innerHTML = `
                <div>
                    <strong>${order.item}</strong> ${orderTypeBadge}
                    <div>Quantité: ${order.quantity}</div>
                    ${order.instructions ? `<div style="color: #667; font-size: 14px; margin-top: 5px;">📝 ${order.instructions}</div>` : ''}
                    <small>⏰ ${order.time}</small>
                </div>
            `;
            
            // Add to top of list
            if (list.firstChild) {
                list.insertBefore(div, list.firstChild);
            } else {
                list.appendChild(div);
            }
        }
        
        // Function to clear all orders
        function clearAllOrders() {
            if (confirm('Are you sure you want to clear ALL orders from kitchen display?')) {
                localStorage.removeItem('kitchenOrders');
                localStorage.setItem('lastUpdate', Date.now().toString());
                document.getElementById('sentOrdersList').innerHTML = '';
                showStatus("All orders cleared from kitchen!", "success");
                
                setTimeout(() => {
                    document.getElementById('statusMessage').style.display = 'none';
                }, 3000);
            }
        }
        
        // Function to show status message
        function showStatus(message, type) {
            const statusDiv = document.getElementById('statusMessage');
            statusDiv.innerHTML = message;
            statusDiv.className = `status-message status-${type}`;
            statusDiv.style.display = 'block';
        }
        
        // Function to play notification sound
        function playNotificationSound() {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + 0.3);
            } catch (e) {
                console.log("Sound not supported");
            }
        }