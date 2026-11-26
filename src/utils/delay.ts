 

export const delay = (ms: number,message?:string): Promise<void> => {
   return new Promise((resolve) => {
        if(message) console.log( message)
        setTimeout(resolve, ms)
    });
};