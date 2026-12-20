export const starter = String.raw`#include <bits/stdc++.h>
using namespace std;

int main() {
    ios::sync_with_stdio(false);
    cin.tie(nullptr);

    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;

    int sum = accumulate(a.begin(), a.end(), 0);
    cout << sum << '\n';

    return 0;
}`
export const exampleInput = '5\n1 2 3 4 5'
export const blank = `#include <bits/stdc++.h>
using namespace std;

int main() {
    \n    return 0;
}`
