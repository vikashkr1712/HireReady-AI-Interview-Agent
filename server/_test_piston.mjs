const code = `#include <bits/stdc++.h>
using namespace std;
int main() {
    int n; cin >> n;
    vector<long long> nums(n);
    for(int i=0;i<n;i++) cin >> nums[i];
    long long target; cin >> target;
    for(int i=0;i<n;i++) for(int j=i+1;j<n;j++) if(nums[i]+nums[j]==target){cout<<i<<" "<<j;return 0;}
    return 0;
}`;

const stdin = "4\n2 7 11 15\n9";

async function testApi(label, url, bodyFn) {
    try {
        const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(bodyFn()) });
        const d = await r.json();
        console.log(`\n[${label}] HTTP ${r.status}`);
        console.log('stdout:', JSON.stringify(d.run?.stdout ?? d.stdout ?? d.output ?? d));
    } catch(e) {
        console.log(`[${label}] ERROR: ${e.message}`);
    }
}

// Test 1: Glot.io (free, no auth for anonymous)
await testApi('glot.io', 'https://glot.io/api/run/c++/latest', () => ({
    files: [{ name: 'main.cpp', content: code }],
    stdin
}));

// Test 2: CodeX API (free, no auth)
await testApi('codex', 'https://api.codex.jaagrav.in', () => ({
    code,
    language: 'cpp',
    input: stdin
}));

// Test 3: Wandbox (free, no auth)
try {
    const r = await fetch('https://wandbox.org/api/compile.json', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, compiler: 'gcc-head', stdin })
    });
    const d = await r.json();
    console.log(`\n[wandbox] HTTP ${r.status}`);
    console.log('program_output:', JSON.stringify(d.program_output));
    console.log('compiler_error:', JSON.stringify(d.compiler_error));
} catch(e) { console.log('[wandbox] ERROR:', e.message); }

// Test 4: Piston from alternate host
await testApi('piston-revelo', 'https://piston.revelo.io/api/v2/execute', () => ({
    language: 'c++', version: '*',
    files: [{ name: 'main.cpp', content: code }],
    stdin
}));
