// ============================================
        // UPDATED: Orders show oldest first, auto-remove after 2 minutes
        // ============================================
        
        let lastOrdersHash = "";
        let lastUpdateTime = 0;
        let autoRemoveInterval = null;
        
        // Function to format time elapsed
        function formatTimeElapsed(ms) {
            const seconds = Math.floor(ms / 1000);
            const minutes = Math.floor(seconds / 60);
            const remainingSeconds = seconds % 60;
            
            if (minutes > 0) {
                return `${minutes}m ${remainingSeconds}s`;
            }
            return `${seconds}s`;
        }
        
        // Function to get timer class based on age
        function getTimerClass(ms) {
            const seconds = ms / 1000;
            if (seconds > 100) { // More than 100 seconds (1:40)
                return "timer-expiring";
            } else if (seconds > 60) { // More than 60 seconds (1:00)
                return "timer-warning";
            }
            return "timer-normal";
        }
        
        // Function to update current time
        function updateCurrentTime() {
            const now = new Date();
            document.getElementById('currentTime').textContent = 
                now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});
        }
        
        // Function to auto-remove old orders (2 minutes = 120,000 ms)
        function autoRemoveOldOrders() {
            try {
                let orders = JSON.parse(localStorage.getItem('kitchenOrders')) || [];
                const now = Date.now();
                const twoMinutesAgo = now - 300000; // 5 minutes in milliseconds
                
                // Filter out orders older than 2 minutes
                const activeOrders = orders.filter(order => order.id > twoMinutesAgo);
                
                // If orders were removed, update storage
                if (activeOrders.length !== orders.length) {
                    localStorage.setItem('kitchenOrders', JSON.stringify(activeOrders));
                    localStorage.setItem('lastUpdate', now.toString());
                    loadOrders(); // Refresh display
                }
            } catch (error) {
                console.error("Error removing old orders:", error);
            }
        }
        
        // Function to load and display orders
        function loadOrders() {
            try {
                const orders = JSON.parse(localStorage.getItem('kitchenOrders')) || [];
                const tableBody = document.getElementById('ordersTableBody');
                const emptyState = document.getElementById('emptyState');
                const ordersTable = document.getElementById('ordersTable');
                
                // Calculate hash of current orders
                const ordersHash = JSON.stringify(orders);
                
                // Only update if something changed OR if it's been 5+ seconds
                const now = Date.now();
                const timeSinceLastUpdate = now - lastUpdateTime;
                
                if (ordersHash === lastOrdersHash && timeSinceLastUpdate < 5000) {
                    return;
                }
                
                // Update tracking variables
                lastOrdersHash = ordersHash;
                lastUpdateTime = now;
                
                if (orders.length === 0) {
                    tableBody.innerHTML = '';
                    emptyState.style.display = 'block';
                    ordersTable.style.display = 'none';
                    return;
                }
                
                emptyState.style.display = 'none';
                ordersTable.style.display = 'table';
                
                // ============================================
                // UPDATED: Sort by OLDEST first (ascending order by ID)
                // ============================================
                orders.sort((a, b) => a.id - b.id);
                
                let html = '';
                let hasNewOrder = false;
                
                orders.forEach(order => {
                    // Calculate order age
                    const orderAge = now - order.id;
                    
                    // Check if this is a new order (less than 10 seconds old)
                    const isNew = orderAge < 10000;
                    
                    // Check if order is old (more than 60 seconds)
                    const isOld = orderAge > 60000;
                    
                    // Check if order is expiring soon (more than 100 seconds)
                    const isExpiring = orderAge > 100000;
                    
                    if (isNew) {
                        hasNewOrder = true;
                    }
                    
                    // Check if urgent
                    const isUrgent = order.instructions && (
                        order.instructions.toLowerCase().includes('urgent') || 
                        order.instructions.toLowerCase().includes('rush') ||
                        order.instructions.toLowerCase().includes('asap') ||
                        order.instructions.toLowerCase().includes('quick')
                    );
                    
                    const orderTypeClass = order.orderType === 'local' ? 'type-local' : 'type-delivery';
                    const orderTypeText = order.orderType === 'local' ? 'En Local' : 'A emporter';
                    const timerClass = getTimerClass(orderAge);
                    
                    html += `
                    <tr class="order-row ${isNew ? 'new-order' : ''} ${isOld ? 'old-order' : ''} ${isExpiring ? 'fading' : ''}">
                        <td>
                            <div class="order-number">#${String(order.id).slice(-6)}</div>
                        </td>
                        <td>
                            <div class="order-time">
                                ${order.time}<br>
                                <small>${order.date}</small>
                            </div>
                        </td>
                        <td class="order-details">
                            <div class="order-item">
                                <span class="order-quantity">${order.quantity}x</span>
                                ${order.item}
                                <span class="order-type ${orderTypeClass}">${orderTypeText}</span>
                                ${isUrgent ? '<span class="urgent-badge">URGENT</span>' : ''}
                            </div>
                            ${order.instructions ? `
                            <div class="instructions">
                                📝 ${order.instructions}
                            </div>
                            ` : ''}
                        </td>
                        <td>
                            <span class="timer-indicator ${timerClass}">
                                ${formatTimeElapsed(orderAge)}
                            </span>
                        </td>
                    </tr>
                    `;
                });
                
                tableBody.innerHTML = html;
                
                // Play sound for new order
                if (hasNewOrder) {
                    playKitchenSound();
                }
                
            } catch (error) {
                console.error("Error loading orders:", error);
            }
        }
        
        // Function to play kitchen sound
        function playKitchenSound() {
            try {
                const context = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = context.createOscillator();
                const gainNode = context.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(context.destination);
                
                oscillator.frequency.value = 800;
                oscillator.type = 'sine';
                
                gainNode.gain.setValueAtTime(0.3, context.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, context.currentTime + 0.3);
                
                oscillator.start(context.currentTime);
                oscillator.stop(context.currentTime + 0.3);
                
            } catch (e) {
                // Sound not supported, ignore
            }
        }
        
        // ============================================
        // AUTO-UPDATE SYSTEM
        // ============================================
        
        // Method 1: Fast polling
        function startFastPolling() {
            // Check every 2000ms for updates
            setInterval(() => {
                loadOrders();
            }, 20000);
        }
        
        // Method 2: Auto-remove old orders every 10 seconds
        function startAutoRemove() {
            autoRemoveInterval = setInterval(() => {
                autoRemoveOldOrders();
            }, 20000); // Check every 20 seconds
        }
        
        // Method 3: Storage event listener
        window.addEventListener('storage', function(e) {
            if (e.key === 'kitchenOrders' || e.key === 'lastUpdate') {
                loadOrders();
            }
        });
        
        // Method 4: Visibility change
        document.addEventListener('visibilitychange', function() {
            if (!document.hidden) {
                loadOrders();
                autoRemoveOldOrders();
            }
        });
        
        // ============================================
        // INITIALIZATION
        // ============================================
        
        // Initial load
        loadOrders();
        updateCurrentTime();
        autoRemoveOldOrders(); // Clean up old orders on startup
        
        // Start all systems
        startFastPolling();
        startAutoRemove();
        
        // Update time every second
        setInterval(updateCurrentTime, 1000);
        
        // Initial status message
        console.log("Kitchen display initialized - Oldest orders first, auto-remove after 2 minutes");
        