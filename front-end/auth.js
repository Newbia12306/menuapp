async function authFetch(url, options = {}) {
    // 1. 自动获取token
    const token = localStorage.getItem('token');
    
    // 2. 自动设置headers
    const headers = {
        'Content-Type': 'application/json',
        ...options.headers  // 保留用户自定义headers
    };
    
    // 3. 自动添加认证头
    if (token) {
        headers['Authorization'] = `Bearer ${token}`;
    }
    
    // 4. 调用原始fetch
    return fetch(url, {
        ...options,     // 保留所有原有选项
        headers         // 使用增强后的headers
    });
}
async function validateToken(){
    const token = localStorage.getItem('token');

    if(!token){
        window.location.href = '/login.html';
        return false;
    }

    try{
        const response = await fetch('/api/auth/verify',{
            method:'POST',
            headers:{
                'Authorization':`Bearer ${token}`
            }
        });

        if(response.ok){
            return true;
        }else{
            window.location.href = '/login.html';
            return false;
        }
    }catch(error){
        console.error('验证token失败');
        return false;
    }
}