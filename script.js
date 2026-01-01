// Initialize Lucide icons
lucide.createIcons();

const usernameInput = document.getElementById('usernameInput');
const resultsArea = document.getElementById('resultsArea');
const defaultState = document.getElementById('defaultState');

// Handle Enter Key
usernameInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') handleSearch();
});

async function handleSearch() {
    const username = usernameInput.value.trim();
    
    if (!username) {
        alert("Please enter a GitHub username to search.");
        return;
    }

    showLoading();

    try {
        // 1. Fetch User Profile
        const userRes = await fetch(`https://api.github.com/users/${username}`);
        
        if (userRes.status === 404) {
            showError("User not found. Please try another username.");
            return;
        }

        const userData = await userRes.json();

        // 2. Fetch Repositories
        const repoRes = await fetch(`https://api.github.com/users/${username}/repos?sort=updated&per_page=8`);
        const repos = await repoRes.json();

        renderResults(userData, repos);
    } catch (err) {
        showError("An error occurred while fetching data.");
    }
}

function showLoading() {
    defaultState.classList.add('hidden');
    resultsArea.classList.remove('hidden');
    resultsArea.innerHTML = `
        <div class="flex flex-col items-center justify-center py-40">
            <div class="relative w-12 h-12">
                <div class="absolute inset-0 border-4 border-indigo-500/10 rounded-full"></div>
                <div class="absolute inset-0 border-4 border-t-indigo-500 rounded-full animate-spin"></div>
            </div>
            <p class="mt-6 text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">Synchronizing Data</p>
        </div>
    `;
}

function showError(message) {
    resultsArea.innerHTML = `
        <div class="mb-8 flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-200 animate-pulse">
            <i data-lucide="alert-circle" class="w-5 h-5 text-red-500"></i>
            <span class="text-sm font-semibold">${message}</span>
        </div>
    `;
    lucide.createIcons();
}

function renderResults(userData, repos) {
    resultsArea.innerHTML = `
        <div class="space-y-12 animate-in">
            <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
                <!-- Profile Sidebar -->
                <div class="lg:col-span-4 space-y-8">
                    <div class="relative group mx-auto lg:mx-0 w-48 lg:w-full max-w-[320px]">
                        <div class="absolute -inset-4 bg-indigo-500/20 rounded-[2.5rem] blur-2xl"></div>
                        <img src="${userData.avatar_url}" class="relative w-full aspect-square rounded-[2rem] border-4 border-slate-900 shadow-2xl" />
                    </div>
                    <div class="text-center lg:text-left">
                        <h2 class="text-4xl font-bold text-white tracking-tight">${userData.name || userData.login}</h2>
                        <p class="text-xl text-indigo-400 mt-2 font-medium">@${userData.login}</p>
                    </div>
                    <div class="space-y-6 text-slate-400">
                        <p class="text-lg leading-relaxed text-slate-300">${userData.bio || "Crafting digital experiences in the cloud."}</p>
                        <div class="flex flex-wrap gap-4 justify-center lg:justify-start">
                            <div class="bg-slate-900/50 px-4 py-2 rounded-xl border border-white/5">
                                <span class="block text-xl font-bold text-white">${userData.followers}</span>
                                <span class="text-[10px] uppercase tracking-widest text-slate-500">Followers</span>
                            </div>
                            <div class="bg-slate-900/50 px-4 py-2 rounded-xl border border-white/5">
                                <span class="block text-xl font-bold text-white">${userData.following}</span>
                                <span class="text-[10px] uppercase tracking-widest text-slate-500">Following</span>
                            </div>
                        </div>
                        <div class="pt-6 space-y-4 border-t border-white/5 text-sm">
                            ${userData.location ? `<div class="flex items-center gap-3"><i data-lucide="map-pin" class="w-4 h-4 text-indigo-400"></i><span>${userData.location}</span></div>` : ''}
                            <a href="${userData.html_url}" target="_blank" class="flex items-center justify-center gap-2 w-full py-3 bg-white text-slate-950 rounded-2xl text-sm font-bold hover:bg-indigo-400 transition-all shadow-xl">
                                Official Profile <i data-lucide="external-link" class="w-4 h-4"></i>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Repositories Area -->
                <div class="lg:col-span-8">
                    <div class="flex items-center justify-between mb-8">
                        <h3 class="text-2xl font-bold text-white flex items-center gap-3"><i data-lucide="layers" class="text-indigo-400"></i> Project Showcase</h3>
                        <span class="text-xs font-black bg-indigo-500/10 text-indigo-400 px-3 py-1 rounded-full border border-indigo-500/20">${userData.public_repos} TOTAL</span>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                        ${repos.map(repo => `
                            <div class="group p-6 bg-slate-900/30 border border-white/5 rounded-3xl hover:bg-slate-900/60 hover:border-indigo-500/30 transition-all duration-300">
                                <div class="flex items-start justify-between mb-4">
                                    <i data-lucide="book" class="w-4 h-4 text-indigo-400"></i>
                                    <div class="flex items-center gap-1 text-xs font-bold text-slate-500"><i data-lucide="star" class="w-3.5 h-3.5 fill-current"></i><span>${repo.stargazers_count}</span></div>
                                </div>
                                <a href="${repo.html_url}" target="_blank" class="text-lg font-bold text-white hover:text-indigo-400 transition-colors block mb-2">${repo.name}</a>
                                <p class="text-sm text-slate-500 line-clamp-2 h-10 mb-6">${repo.description || "No public brief provided."}</p>
                                <div class="flex items-center justify-between pt-4 border-t border-white/5">
                                    <span class="text-[10px] font-black uppercase tracking-widest text-slate-400">${repo.language || 'Code'}</span>
                                    <i data-lucide="git-fork" class="w-3.5 h-3.5 text-slate-600"></i>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            </div>
        </div>
    `;
    lucide.createIcons(); // Re-initialize icons for the new HTML
}