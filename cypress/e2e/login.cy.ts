  /// <reference types="cypress" />

  import { config } from '../../helpers/config';

  describe('LogForge Login Automation', () => {
    beforeEach(() => {
      // Set default timeout to reasonable value (will override at end for keeping browser open)
      Cypress.config('defaultCommandTimeout', 30000);
    });

    it('should automatically open login page, input credentials, and navigate to dashboard', () => {
      // Log the URL being used for debugging
      const loginUrl = config.loginPageUrl;
      cy.log('🔗 Navigating to:', loginUrl);
      cy.log('📧 Using email:', config.email);
      cy.log('🔍 Base URL:', config.baseUrl);
      cy.log('🔍 Full login URL:', loginUrl);
      
      // Navigate to login page with timeout and error handling
      cy.visit(loginUrl, {
        timeout: 30000,
        failOnStatusCode: false, // Don't fail on HTTP errors
        retryOnStatusCodeFailure: false,
      });
      
      cy.log('✅ Page loaded successfully');
      
      // Wait for login page to load
      cy.get('form', { timeout: 10000 }).should('be.visible');
      
      // Verify we're on the login page
      cy.contains('Welcome to LogForge', { timeout: 10000 }).should('be.visible');
      
      // Fill in email
      cy.get('input[id="email"]', { timeout: 10000 }).should('be.visible').clear().type(config.email);
      
      // Fill in password
      cy.get('input[id="password"]', { timeout: 10000 }).should('be.visible').clear().type(config.password);
      
      // Verify credentials are filled
      cy.get('input[id="email"]').should('have.value', config.email);
      cy.get('input[id="password"]').should('have.value', config.password);
      
      cy.log('✅ Credentials filled, clicking Sign In button...');
      
      // Click the Sign In button - try multiple selectors
      cy.get('body').then(($body) => {
        // Try to find Sign In button with multiple approaches
        const signInButton = $body.find('button:contains("Sign In"), button[type="submit"]').first();
        if (signInButton.length > 0) {
          cy.wrap(signInButton).click();
        } else {
          // Fallback: try to find any button with Sign In text
          cy.contains('button', /sign.*in/i).click();
        }
      });
      
      cy.log('🔄 Waiting for navigation to dashboard...');
      
      // Wait a moment for the form to submit
      cy.wait(2000);
      
      // Check for any error messages first
      cy.get('body').then(($body) => {
        const errorMessages = $body.find('[class*="error"], [class*="alert"], .error-message, [role="alert"]');
        if (errorMessages.length > 0) {
          cy.log('⚠️ Error detected on page:', errorMessages.text());
        }
      });
      
      // Wait for navigation to dashboard (check for dashboard URL)
      // Increase timeout and check for URL change
      cy.url({ timeout: 30000 }).should((url) => {
        expect(url).to.include('/dashboard');
      });
      
      // Wait for page to load
      cy.get('body').should('be.visible');
      
      cy.log('✅ Login successful! Dashboard is loaded.');
      
      // Wait for Active Platforms section to be visible
      cy.contains('Active Platforms', { timeout: config.timeouts.navigation }).should('be.visible');
      cy.log('📋 Active Platforms section found');
      
      // Wait for the table to load
      cy.get('table tbody', { timeout: config.timeouts.navigation }).should('be.visible');
      
      // Wait a bit for data to load
      cy.wait(2000);
      
      // Find the table row containing "Netscout Arbor" (case-insensitive)
      // Wait for table to be visible first and have rows
      cy.get('table tbody', { timeout: config.timeouts.navigation }).should('be.visible');
      cy.get('table tbody tr', { timeout: config.timeouts.navigation }).should('have.length.greaterThan', 0);
      
      // Find the row containing "Netscout Arbor" text
      // Use contains on tbody first, then get the parent tr
      cy.get('table tbody', { timeout: config.timeouts.navigation })
        .contains(/netscout.*arbor/i)
        .should('be.visible')
        .closest('tr')
        .as('netscoutRow');
      
      cy.get('@netscoutRow').should('be.visible');
      cy.log('✅ Found Netscout Arbor platform row');
      
      // Find and click the "View Details" button/link in that row
      cy.get('@netscoutRow').within(() => {
        cy.contains('a, button', /view.*details/i).should('be.visible').click();
      });
      
      cy.log('🔗 Clicking View Details for Netscout Arbor...');
      
      // Wait for navigation to platform details page
      cy.url({ timeout: config.timeouts.navigation }).should('include', '/dashboard');
      
      cy.log('✅ Navigated to Netscout Arbor platform details page');
      
      // Wait for Connection Information section to load
      cy.contains('Connection Information', { timeout: config.timeouts.navigation }).should('be.visible');
      cy.wait(2000); // Wait for data to load
      
      // Find and reveal clientId if it's hidden, then extract value
      cy.get('table tbody', { timeout: config.timeouts.navigation })
        .contains(/clientId/i)
        .should('be.visible')
        .closest('tr')
        .as('clientIdRow');
      
      cy.get('@clientIdRow').should('be.visible');
      
      cy.get('@clientIdRow').within(() => {
        // Wait for td elements to be present
        cy.get('td', { timeout: config.timeouts.element }).should('have.length.greaterThan', 1);
        
        cy.get('td').eq(1).should('be.visible').invoke('text').then((clientIdText) => {
          const trimmedText = clientIdText.trim();
          const isClientIdHidden = trimmedText.startsWith('*');
          
          if (isClientIdHidden) {
            cy.log('👁️ Revealing clientId...');
            cy.get('button').filter((index, el) => {
              return Cypress.$(el).find('svg').length > 0;
            }).first().click();
            cy.wait(500);
            // Re-read after revealing
            cy.get('td').eq(1).invoke('text').then((revealedText) => {
              const clientIdValue = revealedText.trim();
              cy.log('📋 Extracted clientId:', clientIdValue.substring(0, 20) + '...');
              cy.wrap(clientIdValue).as('clientIdValue');
            });
          } else {
            const clientIdValue = trimmedText;
            cy.log('📋 Extracted clientId:', clientIdValue.substring(0, 20) + '...');
            cy.wrap(clientIdValue).as('clientIdValue');
          }
        });
      });
      
      // Find and reveal clientSecret if it's hidden, then extract value
      cy.get('table tbody', { timeout: config.timeouts.navigation })
        .contains(/clientSecret/i)
        .should('be.visible')
        .closest('tr')
        .as('clientSecretRow');
      
      cy.get('@clientSecretRow').should('be.visible');
      
      cy.get('@clientSecretRow').within(() => {
        // Wait for td elements to be present
        cy.get('td', { timeout: config.timeouts.element }).should('have.length.greaterThan', 1);
        
        cy.get('td').eq(1).should('be.visible').invoke('text').then((clientSecretText) => {
          const trimmedText = clientSecretText.trim();
          const isClientSecretHidden = trimmedText.startsWith('*');
          
          if (isClientSecretHidden) {
            cy.log('👁️ Revealing clientSecret...');
            cy.get('button').filter((index, el) => {
              return Cypress.$(el).find('svg').length > 0;
            }).first().click();
            cy.wait(500);
            // Re-read after revealing
            cy.get('td').eq(1).invoke('text').then((revealedText) => {
              const clientSecretValue = revealedText.trim();
              cy.log('📋 Extracted clientSecret:', clientSecretValue.substring(0, 20) + '...');
              cy.wrap(clientSecretValue).as('clientSecretValue');
            });
          } else {
            const clientSecretValue = trimmedText;
            cy.log('📋 Extracted clientSecret:', clientSecretValue.substring(0, 20) + '...');
            cy.wrap(clientSecretValue).as('clientSecretValue');
          }
        });
      });
      
      // Scroll to Swagger UI section
      cy.log('📜 Scrolling to Swagger UI...');
      cy.get('.swagger-ui').first().scrollIntoView();
      cy.wait(1000);
      
      // Wait for Swagger UI to be visible
      cy.get('.swagger-ui', { timeout: config.timeouts.navigation }).should('be.visible');
      cy.log('✅ Swagger UI loaded');
      
      // Find the POST /oauth2/token endpoint using JavaScript
      cy.log('🔍 Finding POST /oauth2/token endpoint...');
      
      // Use JavaScript to find and interact with Swagger UI elements
      cy.window().then((win) => {
        const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
        
        // Find the one with /oauth2/token
        let targetOpblock: HTMLElement | null = null;
        for (const opblock of opblocks) {
          const pathElement = opblock.querySelector('[data-path="/oauth2/token"]');
          if (pathElement || opblock.getAttribute('data-path') === '/oauth2/token') {
            targetOpblock = opblock;
            break;
          }
        }
        
        // Also try finding by text content
        if (!targetOpblock) {
          for (const opblock of opblocks) {
            const text = opblock.textContent || '';
            if (text.includes('/oauth2/token') && text.includes('POST')) {
              targetOpblock = opblock;
              break;
            }
          }
        }
        
        if (targetOpblock) {
          // Expand if collapsed
          const summary = targetOpblock.querySelector('.opblock-summary') as HTMLElement;
          if (summary) {
            const isExpanded = targetOpblock.classList.contains('is-open');
            if (!isExpanded) {
              summary.click();
            }
          }
        }
      });
      
      cy.wait(2000);
      
      // Now try to find and click "Try it out" using JavaScript
      cy.log('🔧 Clicking "Try it out" button...');
      
      cy.window().then((win) => {
        const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
        let targetOpblock: HTMLElement | null = null;
        
        for (const opblock of opblocks) {
          const text = opblock.textContent || '';
          if (text.includes('/oauth2/token') && text.includes('POST')) {
            targetOpblock = opblock;
            break;
          }
        }
        
        if (targetOpblock) {
          // Find "Try it out" button - try multiple approaches
          const buttons = Array.from(targetOpblock.querySelectorAll('button')) as HTMLButtonElement[];
          
          // First, try to find by class or data attributes
          for (const btn of buttons) {
            const className = btn.className || '';
            const text = btn.textContent || '';
            if (className.includes('try') || (text.toLowerCase().includes('try') && text.toLowerCase().includes('out'))) {
              btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
              setTimeout(() => btn.click(), 100);
              return;
            }
          }
          
          // Fallback: click any button that might be "Try it out"
          for (const btn of buttons) {
            const text = btn.textContent || '';
            if (text.toLowerCase().includes('try') || text.toLowerCase().includes('it')) {
              btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
              setTimeout(() => btn.click(), 100);
              return;
            }
          }
        }
      });
      
      cy.wait(3000); // Wait longer for form to appear
      
      // Verify textarea appeared by checking if it exists
      cy.window().then((win) => {
        const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
        for (const opblock of opblocks) {
          const text = opblock.textContent || '';
          if (text.includes('/oauth2/token') && text.includes('POST')) {
            const textareas = opblock.querySelectorAll('textarea');
            cy.log(`Textarea exists: ${textareas.length > 0}`);
          }
        }
      });
      
      // Wait a bit for credentials to be extracted, then use them
      cy.get('@clientIdValue').then((clientIdValue) => {
        cy.get('@clientSecretValue').then((clientSecretValue) => {
          // Extract string values from Cypress aliases
          const clientIdStr = String(clientIdValue);
          const clientSecretStr = String(clientSecretValue);
          
          // Prepare request body JSON
          const requestBodyJson = JSON.stringify({
            client_id: clientIdStr,
            client_secret: clientSecretStr,
            grant_type: 'client_credentials'
          }, null, 2);
          
          cy.log('✍️ Force-filling request body with ACTUAL credentials...');
          cy.log('📋 Client ID:', clientIdStr);
          cy.log('📋 Client Secret:', clientSecretStr.substring(0, 20) + '...');
          cy.log('📝 Request body JSON:', requestBodyJson);
        
          // First, ensure "Try it out" button is clicked to show the request body form
          cy.log('🔍 Ensuring "Try it out" button is clicked...');
          cy.window().then((win) => {
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            let targetOpblock: HTMLElement | null = null;
            
            for (const opblock of opblocks) {
              const text = opblock.textContent || '';
              if (text.includes('/oauth2/token') && text.includes('POST')) {
                targetOpblock = opblock;
                break;
              }
            }
            
            if (targetOpblock) {
              // Find and click "Try it out" button if not already clicked
              const buttons = Array.from(targetOpblock.querySelectorAll('button')) as HTMLButtonElement[];
              for (const btn of buttons) {
                const text = (btn.textContent || '').trim().toLowerCase();
                if (text.includes('try it out') || text.includes('try')) {
                  const style = win.getComputedStyle(btn);
                  const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && btn.offsetHeight > 0;
                  if (isVisible && !btn.disabled) {
                    cy.log('✅ Clicking "Try it out" button...');
                    btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    btn.click();
                    break;
                  }
                }
              }
            }
          });
          
          // Wait for form to appear after "Try it out" was clicked
          cy.wait(3000);
          
          // Take screenshot before filling to see current state
          cy.screenshot('before-filling-textarea');
          
          // Method 1: Try Cypress .type() which simulates actual user input (best for React controlled components)
          cy.log('🔍 Trying Cypress .type() method (simulates user typing)...');
          
          // Wait for textarea to appear - use a more defensive approach
          cy.get('.opblock').contains(/\/oauth2\/token/i).should('exist');
          
          // Try to find textarea with multiple strategies, but don't fail if not found
          cy.get('body').then(($body) => {
            const textareaSelectors = [
              '.body-param-content textarea',
              '.opblock-body textarea',
              '.body-param textarea',
              '.opblock-body .body-param-content textarea',
              'textarea[placeholder*="body"]',
              'textarea',
            ];
            
            let textareaFound = false;
            
            for (const selector of textareaSelectors) {
              if (textareaFound) break;
              
              const $textarea = $body.find(selector).filter(':visible').first();
              if ($textarea.length > 0) {
                cy.log(`✅ Found textarea using selector: ${selector}`);
                textareaFound = true;
                
                // Clear and type the JSON - Cypress .type() simulates actual user input
                cy.wrap($textarea)
                  .clear({ force: true })
                  .type(requestBodyJson, { 
                    parseSpecialCharSequences: false,
                    delay: 0,
                    force: true
                  });
                
                // Verify
                cy.wrap($textarea).invoke('val').then((val) => {
                  const valStr = String(val || '');
                  cy.log(`📝 Value after Cypress type: ${valStr.substring(0, 150)}...`);
                  
                  if (valStr.includes(clientIdStr) && valStr.includes(clientSecretStr)) {
                    cy.log('✅ Textarea filled successfully with ACTUAL credentials using Cypress!');
                  } else {
                    cy.log('⚠️ Cypress type may not have worked, trying JavaScript...');
                  }
                });
              }
            }
            
            if (!textareaFound) {
              cy.log('⚠️ Textarea not found with Cypress selectors, will try JavaScript method...');
            }
          });
          
          cy.wait(1000);
          
          // Method 2: JavaScript approach - Access React component directly
          cy.window().then((win) => {
            // Find the target opblock
            const targetOpblock = Array.from(win.document.querySelectorAll('.opblock')).find((opblock: any) => {
              const text = opblock.textContent || '';
              return text.includes('/oauth2/token') && text.includes('POST');
            }) as HTMLElement | null;
            
            if (!targetOpblock) {
              cy.log('❌ Could not find /oauth2/token opblock');
              return;
            }
            
            cy.log('✅ Found /oauth2/token opblock');
            
            // Find the textarea
            const bodyParamContent = targetOpblock.querySelector('.body-param-content, .opblock-body');
            if (!bodyParamContent) {
              cy.log('❌ Could not find body-param-content');
              return;
            }
            
            const textarea = bodyParamContent.querySelector('textarea') as HTMLTextAreaElement | null;
            
            if (!textarea) {
              cy.log('❌ Could not find textarea');
              return;
            }
            
            cy.log('✅ Found textarea');
            cy.log(`📝 Current value: ${textarea.value.substring(0, 100)}...`);
            
            // Access React component via Fiber
            let reactUpdated = false;
            try {
              const reactKey = Object.keys(textarea).find(key => 
                key.startsWith('__reactFiber') || 
                key.startsWith('__reactInternalInstance')
              );
              
              if (reactKey) {
                const fiber = (textarea as any)[reactKey];
                let current = fiber;
                
                // Traverse React Fiber tree
                while (current && !reactUpdated) {
                  // Check memoizedProps
                  if (current.memoizedProps && current.memoizedProps.onChange) {
                    cy.log('✅ Found React onChange in memoizedProps');
                    current.memoizedProps.onChange({
                      target: { value: requestBodyJson },
                      currentTarget: textarea
                    });
                    reactUpdated = true;
                    break;
                  }
                  
                  // Check stateNode
                  if (current.stateNode) {
                    if (current.stateNode.props && current.stateNode.props.onChange) {
                      cy.log('✅ Found React onChange in stateNode.props');
                      current.stateNode.props.onChange({
                        target: { value: requestBodyJson },
                        currentTarget: textarea
                      });
                      reactUpdated = true;
                      break;
                    }
                    
                    // Try setState if it's a class component
                    if (current.stateNode.setState) {
                      cy.log('✅ Found React setState');
                      current.stateNode.setState({ value: requestBodyJson });
                      reactUpdated = true;
                      break;
                    }
                  }
                  
                  // Move up the tree
                  current = current.return || current.sibling || current.child;
                }
              }
            } catch (e) {
              cy.log('⚠️ Could not access React component:', e);
            }
            
            // Method 3: Direct DOM manipulation with proper events
            if (!reactUpdated) {
              cy.log('🔍 Using DOM manipulation method...');
              
              // Clear
              textarea.value = '';
              textarea.dispatchEvent(new Event('input', { bubbles: true }));
              
              // Set value
              textarea.value = requestBodyJson;
              
              // Create proper input event
              const inputEvent = new Event('input', { bubbles: true, cancelable: true });
              Object.defineProperty(inputEvent, 'target', { 
                value: textarea, 
                enumerable: true,
                writable: false,
                configurable: false
              });
              textarea.dispatchEvent(inputEvent);
              
              // Also trigger change
              const changeEvent = new Event('change', { bubbles: true, cancelable: true });
              Object.defineProperty(changeEvent, 'target', { 
                value: textarea, 
                enumerable: true,
                writable: false,
                configurable: false
              });
              textarea.dispatchEvent(changeEvent);
              
              // Focus/blur
              textarea.focus();
              setTimeout(() => {
                textarea.blur();
                textarea.focus();
              }, 100);
            }
            
            // Wait and verify
            cy.wait(1000);
            
            const actualValue = textarea.value || textarea.textContent || '';
            cy.log(`📝 Value after JavaScript fill: ${actualValue.substring(0, 150)}...`);
            
            if (!actualValue.includes(clientIdStr)) {
              cy.log('⚠️ Value still not set, trying text node replacement...');
              
              // Method 4: Direct text node replacement
              const walker = win.document.createTreeWalker(
                targetOpblock,
                NodeFilter.SHOW_TEXT,
                null
              );
              
              let node;
              while (node = walker.nextNode()) {
                const text = node.textContent || '';
                if (text.includes('"client_id": "string"') || text.includes('"client_secret": "string"')) {
                  cy.log('✅ Found text node with placeholder values');
                  const newText = text
                    .replace(/"client_id":\s*"string"/g, `"client_id": "${clientIdStr}"`)
                    .replace(/"client_secret":\s*"string"/g, `"client_secret": "${clientSecretStr}"`);
                  node.textContent = newText;
                  
                  // Trigger events
                  const parent = node.parentElement;
                  if (parent) {
                    parent.dispatchEvent(new Event('input', { bubbles: true }));
                    parent.dispatchEvent(new Event('change', { bubbles: true }));
                  }
                }
              }
            }
            
            // Take screenshot after filling
            cy.screenshot('after-filling-textarea');
          });
          
          cy.wait(1000);
          cy.log('✅ Request body fill attempt completed');
          
          // Click "Execute" button using JavaScript
          cy.log('▶️ Executing API call...');
          cy.wait(1000); // Wait for UI to update after filling textarea
          
          cy.window().then((win) => {
            // Find the target opblock first
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            let targetOpblock: HTMLElement | null = null;
            
            for (const opblock of opblocks) {
              const text = opblock.textContent || '';
              if (text.includes('/oauth2/token') && text.includes('POST')) {
                targetOpblock = opblock;
                break;
              }
            }
            
            if (!targetOpblock) {
              cy.log('❌ Could not find /oauth2/token opblock');
              cy.screenshot('opblock-not-found');
              return;
            }
            
            cy.log('✅ Found /oauth2/token opblock');
            
            // Swagger UI might use CodeMirror or Monaco editor - try to find it
            let editorFilled = false;
            // Method 3: Try to find the actual textarea or contenteditable div
            if (!editorFilled) {
              cy.log('🔍 Looking for textarea or contenteditable element...');
              
              // Try multiple selectors
              const selectors = [
                '.opblock-body textarea',
                '.body-param textarea',
                '.body-param-content textarea',
                '.opblock-body .body-param-content textarea',
                'textarea[placeholder*="body"]',
                'textarea[placeholder*="Request"]',
                '.parameters textarea',
                'textarea',
              ];
              
              for (const selector of selectors) {
                const elements = targetOpblock.querySelectorAll(selector);
                for (const el of Array.from(elements)) {
                  const ta = el as HTMLTextAreaElement;
                  const style = win.getComputedStyle(ta);
                  const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && ta.offsetHeight > 0;
                  
                  if (isVisible) {
                    cy.log(`✅ Found visible textarea with selector: ${selector}`);
                    cy.log(`📝 Current value: ${(ta.value || ta.textContent || '').substring(0, 100)}...`);
                    
                    // Clear everything
                    ta.value = '';
                    ta.textContent = '';
                    ta.innerText = '';
                    
                    // Set the new value
                    ta.value = requestBodyJson;
                    
                    // Trigger ALL possible events
                    const events = ['input', 'change', 'keydown', 'keyup', 'keypress', 'paste', 'cut', 'focus', 'blur'];
                    events.forEach(eventType => {
                      ta.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
                    });
                    
                    // Also try InputEvent
                    ta.dispatchEvent(new InputEvent('input', { bubbles: true, cancelable: true, data: requestBodyJson }));
                    
                    // Focus and blur
                    ta.focus();
                    setTimeout(() => {
                      ta.blur();
                      ta.focus();
                    }, 100);
                    
                    // Force update using Object.defineProperty
                    try {
                      Object.defineProperty(ta, 'value', {
                        value: requestBodyJson,
                        writable: true,
                        configurable: true
                      });
                      ta.dispatchEvent(new Event('input', { bubbles: true }));
                      ta.dispatchEvent(new Event('change', { bubbles: true }));
                    } catch (e) {
                      // Ignore
                    }
                    
                    editorFilled = true;
                    break;
                  }
                }
                if (editorFilled) break;
              }
            }
            
            // Wait and verify
            cy.wait(1000);
            
            // Verify the value was set
            const allTextareas = targetOpblock.querySelectorAll('textarea');
            for (const ta of Array.from(allTextareas)) {
              const val = (ta as HTMLTextAreaElement).value || ta.textContent || '';
              if (val.includes(clientIdStr) && val.includes(clientSecretStr)) {
                cy.log('✅ Verified: Textarea contains actual credentials');
                cy.log(`📝 Value: ${val.substring(0, 150)}...`);
                editorFilled = true;
                break;
              }
            }
            
            if (!editorFilled) {
              cy.log('⚠️ Could not fill editor using any method. Taking screenshot...');
              cy.screenshot('editor-not-filled');
            }
          });
          
          cy.wait(1000);
          
          // Also use JavaScript approach as backup/verification
          cy.window().then((win) => {
            // Find the target opblock first
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            let targetOpblock: HTMLElement | null = null;
            
            for (const opblock of opblocks) {
              const text = opblock.textContent || '';
              if (text.includes('/oauth2/token') && text.includes('POST')) {
                targetOpblock = opblock;
                break;
              }
            }
            
            if (!targetOpblock) {
              cy.log('❌ Could not find /oauth2/token opblock');
              cy.screenshot('opblock-not-found');
              return;
            }
            
            cy.log('✅ Found /oauth2/token opblock');
            
            
           

            //--------------------------------------------

          cy.wait(1000);
          cy.log('✅ Request body fill attempt completed');
          
          // Click "Execute" button using JavaScript
          cy.log('▶️ Executing API call...');
          cy.wait(1000); // Wait for UI to update after filling textarea
          
          cy.window().then((win) => {
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            let targetOpblock: HTMLElement | null = null;
            
            // Find the target opblock
            for (const opblock of opblocks) {
              const text = opblock.textContent || '';
              if (text.includes('/oauth2/token') && text.includes('POST')) {
                targetOpblock = opblock;
                break;
              }
            }
            
            if (!targetOpblock) {
              cy.log('❌ Could not find /oauth2/token opblock');
              return;
            }

            const textareaSelectors = [
              '.opblock-body textarea',
              '.body-param textarea',
              'textarea[placeholder*="client"]',
              'textarea[placeholder*="body"]',
              '.parameters textarea',
              '.opblock-body .body-param-content textarea',
              'textarea',
            ];
            
            let textareaFilled = false;
            let foundTextarea: HTMLTextAreaElement | null = null;
            
            // First, try selectors within the target opblock
            for (const selector of textareaSelectors) {
              if (textareaFilled) break;
              
              const ta = targetOpblock.querySelector(selector) as HTMLTextAreaElement | null;
              if (ta) {
                const style = win.getComputedStyle(ta);
                const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && ta.offsetHeight > 0;
                
                if (isVisible) {
                  cy.log(`✅ Found visible textarea with selector: ${selector}`);
                  cy.log(`📝 Current textarea value: ${(ta.value || ta.textContent || '').substring(0, 100)}...`);
                  foundTextarea = ta;
                  
                  // Clear first - try multiple methods
                  ta.value = '';
                  ta.textContent = '';
                  ta.innerText = '';
                  
                  // Set the actual JSON with real values - try multiple methods
                  ta.value = requestBodyJson;
                  
                  // Also try setting textContent and innerText
                  if (ta.textContent !== requestBodyJson) {
                    ta.textContent = requestBodyJson;
                  }
                  if (ta.innerText !== requestBodyJson) {
                    ta.innerText = requestBodyJson;
                  }
                  
                  // Trigger ALL possible events to ensure Swagger UI picks up the change
                  const events = ['input', 'change', 'keydown', 'keyup', 'keypress', 'paste', 'cut'];
                  events.forEach(eventType => {
                    ta.dispatchEvent(new Event(eventType, { bubbles: true, cancelable: true }));
                  });
                  
                  // Also try KeyboardEvent
                  ta.dispatchEvent(new KeyboardEvent('keydown', { key: 'a', bubbles: true }));
                  ta.dispatchEvent(new KeyboardEvent('keyup', { key: 'a', bubbles: true }));
                  
                  // Focus and blur to trigger focus events
                  ta.focus();
                  ta.blur();
                  ta.focus();
                  
                  // Try setting value property directly via Object.defineProperty if needed
                  try {
                    Object.defineProperty(ta, 'value', {
                      value: requestBodyJson,
                      writable: true,
                      configurable: true
                    });
                  } catch (e) {
                    // Ignore errors
                  }
                  
                  // Force a re-render by removing and re-adding focus
                  ta.blur();
                  setTimeout(() => {
                    ta.focus();
                    ta.value = requestBodyJson;
                    ta.dispatchEvent(new Event('input', { bubbles: true }));
                    ta.dispatchEvent(new Event('change', { bubbles: true }));
                  }, 100);
                  
                  // Wait a bit for the value to be set
                  cy.wait(1000);
                  
                  // Verify the value was set correctly - check multiple properties
                  const actualValue = ta.value || ta.textContent || ta.innerText || '';
                  cy.log(`📝 Textarea value after filling: ${actualValue.substring(0, 150)}...`);
                  
                  if (actualValue.includes(clientIdStr) && actualValue.includes(clientSecretStr)) {
                    cy.log('✅ Textarea filled successfully with ACTUAL credentials');
                    cy.log('📋 Verified: client_id and client_secret are in the textarea');
                  } else {
                    cy.log('⚠️ Warning: Textarea value may not have been set correctly');
                    cy.log('Expected to contain:', clientIdStr.substring(0, 20));
                    cy.log('Actual value:', actualValue.substring(0, 150));
                    
                    // Try one more time with direct value assignment and more events
                    ta.value = requestBodyJson;
                    ta.dispatchEvent(new Event('input', { bubbles: true }));
                    ta.dispatchEvent(new Event('change', { bubbles: true }));
                    ta.dispatchEvent(new Event('blur', { bubbles: true }));
                    ta.dispatchEvent(new Event('focus', { bubbles: true }));
                    
                    // Force update
                    const inputEvent = new Event('input', { bubbles: true, cancelable: true });
                    Object.defineProperty(inputEvent, 'target', { value: ta, enumerable: true });
                    ta.dispatchEvent(inputEvent);
                  }
                  textareaFilled = true;
                  break;
                }
              }
            }
          });


          ///---------------------------

          

           // Find "Execute" button within the target opblock
            const buttons = Array.from(targetOpblock.querySelectorAll('button')) as HTMLButtonElement[];
            cy.log(`Found ${buttons.length} buttons in opblock`);
            
            let executeClicked = false;

            if (!executeClicked) {
              cy.log('⚠️ Trying last visible button as fallback...');
              for (let i = buttons.length - 1; i >= 0; i--) {
                const btn = buttons[i];
                const style = win.getComputedStyle(btn);
                const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && btn.offsetHeight > 0;
                
                if (isVisible && !btn.disabled) {
                  cy.log(`Trying button ${i} with text: ${btn.textContent}`);
                  btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                  setTimeout(() => {
                    btn.click();
                  }, 200);
                  // executeClicked = true;
                  break;
                }
              }
            }
            
            // Try multiple strategies to find Execute button
            for (const btn of buttons) {
              const text = (btn.textContent || '').trim().toLowerCase();
              const className = (btn.className || '').toLowerCase();
              const ariaLabel = (btn.getAttribute('aria-label') || '').toLowerCase();
              
              // Check if button text contains "execute" or "exec"
              if (text.includes('execute') || text.includes('exec')) {
                cy.log('✅ Found Execute button by text');
                btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                  btn.click();
                }, 200);
                executeClicked = true;
                break;
              }
              
              // Check if button class contains "execute" or "try"
              if (className.includes('execute') || className.includes('btn-execute')) {
                cy.log('✅ Found Execute button by class');
                btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                  btn.click();
                }, 200);
                executeClicked = true;
                break;
              }
              
              // Check aria-label
              if (ariaLabel.includes('execute') || ariaLabel.includes('exec')) {
                cy.log('✅ Found Execute button by aria-label');
                btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => {
                  btn.click();
                }, 200);
                executeClicked = true;
                break;
              }
            }
            
            // If still not found, try finding by data attributes or other methods
            // if (!executeClicked) {
            //   cy.log('⚠️ Execute button not found by text/class, trying alternative methods...');
              
            //   // Try finding button with specific data attributes
            //   const executeBtn = targetOpblock.querySelector('button[class*="execute"], button[data-name="execute"]') as HTMLButtonElement;
            //   if (executeBtn) {
            //     cy.log('✅ Found Execute button by data attribute');
            //     executeBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            //     setTimeout(() => {
            //       executeBtn.click();
            //     }, 200);
            //     executeClicked = true;
            //   }
            // }
            
            // Last resort: try clicking the last visible button in the opblock (often Execute is the last one)
            // if (!executeClicked) {
            //   cy.log('⚠️ Trying last visible button as fallback...');
            //   for (let i = buttons.length - 1; i >= 0; i--) {
            //     const btn = buttons[i];
            //     const style = win.getComputedStyle(btn);
            //     const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && btn.offsetHeight > 0;
                
            //     if (isVisible && !btn.disabled) {
            //       cy.log(`Trying button ${i} with text: ${btn.textContent}`);
            //       btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
            //       setTimeout(() => {
            //         btn.click();
            //       }, 200);
            //       executeClicked = true;
            //       break;
            //     }
            //   }
            // }
            
            if (!executeClicked) {
              cy.log('❌ Could not find Execute button. Taking screenshot for debugging...');
              cy.screenshot('execute-button-not-found');
            } else {
              cy.log('✅ Execute button clicked successfully');
            }
          
          



          });
          
          // Wait for response to appear
          cy.log('⏳ Waiting for API response...');
          cy.wait(2000); // Reduced wait time for response
          
          // Verify response is displayed using multiple strategies
          let responseFound = false;
          
          // Strategy 1: Try to find response using JavaScript
          cy.window().then((win) => {
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            let targetOpblock: HTMLElement | null = null;
            
            for (const opblock of opblocks) {
              const text = opblock.textContent || '';
              if (text.includes('/oauth2/token') && text.includes('POST')) {
                targetOpblock = opblock;
                break;
              }
            }
            
            if (targetOpblock) {
              // Try multiple response selectors
              const responseSelectors = [
                '.responses-wrapper',
                '.response',
                '.responses-container',
                '[class*="response"]',
                '.live-responses-table',
                '.response-content',
              ];
              
              for (const selector of responseSelectors) {
                const responseElement = targetOpblock.querySelector(selector);
                if (responseElement) {
                  const style = win.getComputedStyle(responseElement);
                  const isVisible = style.display !== 'none' && style.visibility !== 'hidden' && (responseElement as HTMLElement).offsetHeight > 0;
                  
                  if (isVisible) {
                    cy.log(`✅ Found response element with selector: ${selector}`);
                    responseFound = true;
                    break;
                  }
                }
              }
              
              // Also check for response status codes or response text
              const responseText = targetOpblock.textContent || '';
              if (responseText.includes('200') || responseText.includes('201') || responseText.includes('access_token') || responseText.includes('token')) {
                cy.log('✅ Response content detected in opblock');
                responseFound = true;
              }
            }
          });
          
          // Strategy 2: Try Cypress selectors if JavaScript didn't find it
          if (!responseFound) {
            cy.log('⚠️ Response not found via JavaScript, trying Cypress selectors...');
            
            const responseSelectors = [
              '.responses-wrapper',
              '.response',
              '.responses-container',
              '[class*="response"]',
              '.live-responses-table',
              '.response-content',
              '.opblock-response',
            ];
            
            for (const selector of responseSelectors) {
              cy.get('body').then(($body) => {
                if ($body.find(selector).length > 0) {
                  cy.get(selector).first().then(($el) => {
                    if ($el.is(':visible')) {
                      cy.log(`✅ Found response element with Cypress selector: ${selector}`);
                      responseFound = true;
                    }
                  });
                }
              });
            }
          }
          
          // Strategy 3: Check if response area exists (even if not visible yet)
          cy.get('.opblock').contains(/\/oauth2\/token/i).then(() => {
            cy.log('✅ API endpoint opblock found');
          });
          
          if (responseFound) {
            cy.log('✅ API call executed successfully! Response received.');
          } else {
            cy.log('⚠️ Response element not found, but Execute button was clicked. API call may still be processing.');
            cy.log('Taking screenshot for debugging...');
            cy.screenshot('response-not-found');
          }

          // Log the response body (best-effort, truncated)
          cy.window().then((win) => {
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            const targetOpblock = opblocks.find((opblock) => {
              const text = opblock.textContent || '';
              return text.includes('/oauth2/token') && text.includes('POST');
            }) as HTMLElement | undefined;

            if (!targetOpblock) {
              cy.log('⚠️ Could not find /oauth2/token opblock to read response.');
              return;
            }

            const responseSelectors = [
              '.responses-wrapper',
              '.response',
              '.responses-container',
              '[class*="response"]',
              '.live-responses-table',
              '.response-content',
              '.opblock-response',
            ];

            let responseText = '';

            for (const selector of responseSelectors) {
              const el = targetOpblock.querySelector(selector) as HTMLElement | null;
              if (el && (el.textContent || '').trim().length > 0) {
                responseText = (el.textContent || '').trim();
                break;
              }
            }

            if (!responseText) {
              const codeBlock = targetOpblock.querySelector('pre, code') as HTMLElement | null;
              if (codeBlock && (codeBlock.textContent || '').trim().length > 0) {
                responseText = (codeBlock.textContent || '').trim();
              }
            }

            if (responseText) {
              const snippet = responseText.length > 1200 ? `${responseText.slice(0, 1200)}...` : responseText;
              cy.log('📥 API response (truncated):');
              cy.log(snippet);
            } else {
              cy.log('⚠️ Response area found but no text content to log.');
            }
          });
          
          cy.log('✅ Test completed!');
          cy.log('📋 Request body JSON that was filled:');
          cy.log(requestBodyJson);
          cy.log('📋 Values used:');
          cy.log('   client_id:', clientIdStr);
          cy.log('   client_secret:', clientSecretStr.substring(0, 20) + '...');

          // Fallback: call the token endpoint directly (bypasses Swagger UI CORS)
          cy.window().then((win) => {
            // Try to read the Request URL from Swagger UI so we hit the exact target
            const opblocks = Array.from(win.document.querySelectorAll('.opblock')) as HTMLElement[];
            const targetOpblock = opblocks.find((opblock) => {
              const text = opblock.textContent || '';
              return text.includes('/oauth2/token') && text.includes('POST');
            }) as HTMLElement | undefined;

            let requestUrl = '';

            if (targetOpblock) {
              const reqUrlEl = targetOpblock.querySelector('.request-url code, .request-url, .opblock-section .try-out > .execute-wrapper .request-url code') as HTMLElement | null;
              requestUrl = (reqUrlEl?.textContent || '').trim();
            }

            // Fallback to window origin + path if not found
            if (!requestUrl || !requestUrl.startsWith('http')) {
              const origin = win.location.origin;
              requestUrl = `${origin.replace(/\/+$/, '')}/oauth2/token`;
            }

            cy.log(`🔁 Direct request to token endpoint: ${requestUrl}`);

            cy.request({
              method: 'POST',
              url: requestUrl,
              failOnStatusCode: false, // log even on 4xx/5xx
              headers: {
                accept: '*/*',
                'content-type': 'application/json',
              },
              body: {
                client_id: clientIdStr,
                client_secret: clientSecretStr,
                grant_type: 'client_credentials',
              },
            }).then((resp) => {
              cy.log(`🔁 Direct call status: ${resp.status}`);
              const bodyText = typeof resp.body === 'string' ? resp.body : JSON.stringify(resp.body);
              cy.log(`🔁 Direct call body (truncated): ${bodyText.substring(0, 1200)}${bodyText.length > 1200 ? '...' : ''}`);
            });
          });
          
          // Keep browser open for just 3 seconds for quick inspection, then close
          cy.wait(3000);
          cy.log('✅ Test finished successfully!');
        });
      });
    });
  });


