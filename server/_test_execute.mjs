const code = `#include<bits/stdc++.h>
using namespace std;
int main(){
    int n; cin>>n;
    vector<long long> a(n);
    for(auto& x: a) cin>>x;
    long long t; cin>>t;
    for(int i=0;i<n;i++) for(int j=i+1;j<n;j++) if(a[i]+a[j]==t){cout<<i<<" "<<j; return 0;}
    return 0;
}`;

const r = await fetch('http://localhost:8000/api/execute', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ language: 'cpp', code, stdin: '4\n2 7 11 15\n9' })
});
const d = await r.json();
console.log('HTTP:', r.status);
console.log('stdout:', JSON.stringify(d.stdout));
console.log('stderr:', JSON.stringify(d.stderr));
console.log('compile_error:', JSON.stringify(d.compile_error));
