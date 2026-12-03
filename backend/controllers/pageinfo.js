
import express from 'express'
import * as cheerio from 'cheerio';
import axios from 'axios'

const infoRouter = express.Router()

async function fetchPageInfo( html )
{
	try {
		const $ = cheerio.load(html);
		var result = [ '','',''];
		$('head > title').each((_idx, el) => {
			const txt = $(el).text()
			result[0] = txt
			return false;  // quit 'each' !
		});

		$('head > meta').each((_idx, el) => {
			if( el.attribs['name'] === 'description') {
				const txt =  el.attribs['content']
				result[1] = txt;
				return false
			}
		});

		$('head > meta').each((_idx, el) => {
			if( el.attribs['name'] === 'keywords') {
				const txt =  el.attribs['content']
				result[2] = txt;
				return false
			}
		});

		//console.log( result )
        return { 
            title: result[0],
            description: result[1],
            tags: result[2]
        };
//		return result;
	} catch (error) 
	{
		throw error;
	}
};


infoRouter.get('/', async (request, response) => {
    try {
        const url = request.query.url

        //console.log("GET url = ", url)

        const page = await axios.get(url);
        const html = page.data;	
    
        const result = await fetchPageInfo( html )

        console.log( result )
        response.json( result  )
    }
    catch(exception) {
        throw exception
    }
})

export default infoRouter
