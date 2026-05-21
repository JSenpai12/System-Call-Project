
let isProcessing = false;
let logIdCounter = 1;

// Initialize timestamp
document.getElementById('initTime').textContent = getCurrentTime();

function getCurrentTime() {
    return new Date().toLocaleTimeString();
}

function addLog(message, type = 'info') {
    const logContainer = document.getElementById('logContainer');
    const logEntry = document.createElement('div');
    logEntry.className = `log-entry ${type}`;
    logEntry.innerHTML = `
        <span class="log-timestamp">${getCurrentTime()}</span>
        <span class="log-message">${message}</span>
    `;
    logContainer.appendChild(logEntry);
    logContainer.scrollTop = logContainer.scrollHeight;
}

function setCpuMode(mode) {
    const cpuModeEl = document.getElementById('cpuMode');
    const userSpace = document.getElementById('userSpace');
    const kernelSpace = document.getElementById('kernelSpace');

    if (mode === 'KERNEL') {
        cpuModeEl.textContent = 'KERNEL MODE';
        cpuModeEl.className = 'navbar-value cpu-mode kernel';
        userSpace.classList.remove('active');
        kernelSpace.classList.add('active');
    } else {
        cpuModeEl.textContent = 'USER MODE';
        cpuModeEl.className = 'navbar-value cpu-mode user';
        userSpace.classList.add('active');
        kernelSpace.classList.remove('active');
    }
}

function activateKernelComponent(componentId) {
    // Deactivate all
    document.querySelectorAll('.kernel-component').forEach(comp => {
        comp.classList.remove('active');
    });

    // Activate specific
    if (componentId) {
        document.getElementById(componentId).classList.add('active');
    }
}

function animatePacket() {
    const packet = document.getElementById('packet');
    packet.style.left = '15%';
    packet.style.top = '40%';
    packet.classList.add('active');

    setTimeout(() => {
        packet.style.left = '45%';
        packet.style.top = '40%';
    }, 100);

    setTimeout(() => {
        packet.classList.remove('active');
    }, 1000);
}

function disableButtons(disabled) {
    document.querySelectorAll('.syscall-btn').forEach(btn => {
        btn.disabled = disabled;
    });
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function executeSystemCall(callName) {
    if (isProcessing) return;

    isProcessing = true;
    disableButtons(true);
    document.getElementById('simStatus').textContent = 'PROCESSING';

    // Step 1: User space initiates
    addLog(`${callName}() requested from user space`, 'info');
    await sleep(500);

    // Step 2: Animate packet
    animatePacket();
    await sleep(500);

    // Step 3: Switch to kernel mode
    setCpuMode('KERNEL');
    addLog('CPU entered KERNEL MODE', 'kernel');
    await sleep(500);

    // Step 4: Activate syscall handler
    activateKernelComponent('kernel-syscall');
    addLog('Syscall Handler processing request', 'kernel');
    await sleep(800);

    // Step 5: Process-specific logic
    switch (callName) {
        case 'OPEN':
            activateKernelComponent('kernel-memory');
            addLog('Memory Manager allocating file descriptor', 'kernel');
            await sleep(600);
            addLog('File validated and opened', 'success');
            break;

        case 'READ':
            activateKernelComponent('kernel-memory');
            addLog('Reading file contents from disk', 'kernel');
            await sleep(800);
            addLog('Data transferred to buffer', 'success');
            break;

        case 'WRITE':
            activateKernelComponent('kernel-memory');
            addLog('Writing data to disk', 'kernel');
            await sleep(800);
            addLog('Write operation completed', 'success');
            break;

        case 'FORK':
            activateKernelComponent('kernel-process');
            addLog('Creating new process', 'kernel');
            await sleep(800);
            addLog('Process forked successfully', 'success');
            break;

        case 'EXEC':
            activateKernelComponent('kernel-process');
            addLog('Loading new program', 'kernel');
            await sleep(800);
            activateKernelComponent('kernel-scheduler');
            addLog('Scheduler updating process state', 'kernel');
            await sleep(600);
            addLog('Program execution started', 'success');
            break;

        case 'EXIT':
            activateKernelComponent('kernel-process');
            addLog('Terminating process', 'kernel');
            await sleep(600);
            activateKernelComponent('kernel-memory');
            addLog('Releasing resources', 'kernel');
            await sleep(600);
            addLog('Process terminated', 'warning');
            break;
    }

    await sleep(500);

    // Step 6: Return to user mode
    activateKernelComponent(null);
    setCpuMode('USER');
    addLog('CPU returned to USER MODE', 'success');
    await sleep(300);

    document.getElementById('simStatus').textContent = 'READY';
    disableButtons(false);
    isProcessing = false;
}

// Initialize user space as active
setCpuMode('USER');