import React from 'react';
import { View, StyleSheet, ActivityIndicator, KeyboardAvoidingView, Platform, Image } from 'react-native';
import { WebView } from 'react-native-webview';
import { Header, colors, scaleSize } from '@rn-at/ui-kits';
import MiniApi from '@rn-at/bridge';
// import app from 'app.json';
import axios from 'axios';

const app = {
    "appId": "651d3ae2d0914",
    "name": "",
    "displayName": "",
    "baseURL": "https://apigw-publisher.oneat.org",
    "chatbaseKey": "s0AayRpVGUkOWJm_m1u6s"
}

const CHATBASE_KEY = app.chatbaseKey;

// const INJECTED_JAVASCRIPT = `function removeChatbaseElements() {
//   try {
//       // Xóa các phần tử có text "Powered By Chatbase.co"
//       const textElements = document.evaluate(
//           '//*[contains(translate(text(), "ABCDEFGHIJKLMNOPQRSTUVWXYZ", "abcdefghijklmnopqrstuvwxyz"), "powered by chatbase")]', 
//           document, 
//           null, 
//           XPathResult.UNORDERED_NODE_SNAPSHOT_TYPE, 
//           null
//       );

//       for (let i = 0; i < textElements.snapshotLength; i++) {
//           const element = textElements.snapshotItem(i);
//           element.remove();
//       }

//       // Xóa các ảnh và SVG liên quan đến Chatbase
//       // const imageElements = document.querySelectorAll('img, svg');
//       // imageElements.forEach(img => {
//       //     const attributes = [
//       //         img.getAttribute('src'),
//       //         img.getAttribute('alt'),
//       //         img.getAttribute('title')
//       //     ];

//       //     const chatbaseKeywords = [
//       //         'chatbase', 
//       //         'poweredbychatbase', 
//       //         'chatbase.co', 
//       //         'powered by chatbase'
//       //     ];

//       //     if (attributes.some(attr => 
//       //         attr && chatbaseKeywords.some(keyword => 
//       //             attr.toLowerCase().includes(keyword)
//       //         )
//       //     )) {
//       //         img.remove();
//       //     }
//       // });

//       // Xóa element footer
//       const footerElements = document.querySelectorAll('footer');
//       footerElements.forEach(footer => footer.style.visibility = 'hidden');

//       // Xóa element header
//       const headerElements = document.querySelectorAll('header');
//       headerElements.forEach(header => header.remove());

//       // Xóa các logo hoặc watermark có thể liên quan
//       const logoElements = document.querySelectorAll('[class*="chatbase"], [id*="chatbase"]');
//       logoElements.forEach(el => el.remove());
      
//       return true; // Báo là đã xóa thành công
//   } catch (error) {
//       console.error('Error removing Chatbase elements:', error);
//       return false;
//   }
// }

// function manageChatbaseRemoval() {
//   let attempts = 0;
//   const maxAttempts = 10; // Số lần thử tối đa
//   const interval = 5000; // 5 giây
//   const timeout = 30000; // 30 giây timeout tổng

//   // Chạy ngay lập tức 1 lần
//   const initialRemoval = removeChatbaseElements();

//   // Nếu không xóa được gì, bắt đầu interval
//   if (!initialRemoval) {
//       const removalTimer = setInterval(() => {
//           attempts++;
          
//           try {
//               const removalSuccess = removeChatbaseElements();
              
//               // Nếu đã xóa thành công hoặc đạt số lần thử tối đa
//               if (removalSuccess || attempts >= maxAttempts) {
//                   clearInterval(removalTimer);
//                   console.log('Chatbase removal process completed');
//               }
//           } catch (error) {
//               console.error('Error in Chatbase removal process:', error);
//           }
//       }, interval);

//       // Timeout để dừng quá trình sau 30 giây
//       setTimeout(() => {
//           clearInterval(removalTimer);
//           console.log('Chatbase removal process timed out');
//       }, timeout);
//   }
// }

// // Chạy khi trang đã tải hoàn toàn
// document.addEventListener('DOMContentLoaded', setTimeout(() => {
//   manageChatbaseRemoval()},500));

// // Chạy ngay lập tức
// manageChatbaseRemoval();`;

let App = props => {
  const webview = React.useRef(null);
  const [visible, setVisible] = React.useState(false);
  const [gpt, setGPT] = React.useState({});
  const [creditMessage, setCreditMessage] = React.useState({});
  const [isSendServer, setSendServer] = React.useState(false);

  React.useEffect(() => {
    MiniApi.listen('hardwareBackPress', () => {
      onGoBack();
    });
  }, []);

  React.useEffect(() => {
    checkNumberQuestion();
  }, []);

  const checkNumberQuestion = async () => {
    const options = {
      method: 'GET',
      url: `${app.baseURL}/backend-service/api/v1/gpt-bot?api_key=${CHATBASE_KEY}&user_id=${props?.index}`,
      headers: {
        'content-type': 'application/json',
        accept: 'application/json',
      },
    };
    axios
      .request(options)
      .then(function (response) {
        if (response.data?.data) {
          const gptRes = response.data?.data;
          setGPT({
            gptAvailableToday: gptRes?.gpt_available_today,
            gptId: gptRes?.gpt?.id,
          });
          setCreditMessage({
            creditMessageAmount: gptRes?.gpt?.credit_message_amount,
            messageUsed: gptRes?.gpt?.message_used,
          });
        }
      })
      .catch(function (error) {
        console.log(error);
      });
  };

  const handleMessage = data => {
    console.log('log data', data);
    // setTimes(times + 1);
    const listMessage = JSON.parse(data);
    const lastMessage = listMessage[listMessage.length - 1];
    console.log('log lastMessage', lastMessage);
    if (lastMessage?.role === 'user') {
      setSendServer(true);
      const options = {
        method: 'POST',
        url: `${app.baseURL}/backend-service/api/v1/gpt/postback`,
        headers: {
          'content-type': 'application/json',
          accept: 'application/json',
        },
        data: JSON.stringify({
          content: lastMessage?.content,
          user_id: props?.index,
          gpt_bot_id: gpt?.gptId,
        }),
      };
      console.log(options);
      axios
        .request(options)
        .then(function (response) {
          setSendServer(false);
          const gptRes = response.data?.data;
          setGPT({
            gptAvailableToday: gptRes?.gpt_available_today,
            gptId: gptRes?.gpt?.id,
          });
          setCreditMessage({
            creditMessageAmount: gptRes?.gpt?.credit_message_amount,
            messageUsed: gptRes?.gpt?.message_used,
          });
        })
        .catch(function (error) {
          console.log(error);
          MiniApi.showToast(error?.message);
        });
    }
  };

  const onNavigationState = navState => {
    if (!navState?.url?.startsWith('https://www.chatbase.co/chatbot-iframe')) {
      webview?.current?.stopLoading();
      setVisible(false);
      MiniApi.openWebview({ url: navState?.url });
    }
  };

  const renderLoading = () => {
    return (
      visible && (
        <View style={styles.viewLoading}>
          <ActivityIndicator color={colors.loading} size={'large'} style={styles.activityIndicator} />
        </View>
      )
    );
  };

  const renderViewTitle = () => {
    // NOTE:
    // To avoid any compatibility issues with static `require` images between
    // the host app and this miniapp bundle (which caused Android to crash
    // when updating the `source` prop of `RCTImageView`), we no longer render
    // a logo image here. If needed, this can be replaced with a plain text
    // title or a remote URI image that does not rely on packager asset IDs.
    return null;
  };

  const onGoBack = () => {
    if (webview?.current && webview.current.canGoBack) {
      webview.current?.goBack();
    } else {
      MiniApi.goBack();
    }
    return true;
  };

  return (
    <View style={styles.container}>
      <Header
        light
        isBack={false}
        iconCloseName="close-o"
        title={'ACCESSTRADE AI'}
        firstIconName={isSendServer === true ? 'spin-b' : null}
        secondIconName="close-o"
        onPressSecondIcon={onGoBack}
        childrenViewTitle={renderViewTitle()}
      />
      <KeyboardAvoidingView style={styles.keyboardView} behavior="padding" enabled={Platform.OS === 'android'}>
        <WebView
          ref={webview}
          style={styles.webview}
          originWhitelist={['*']}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          scrollEnabled={true}
          scalesPageToFit={true}
          cacheEnabled={false}
          onLoadStart={() => setVisible(true)}
          onLoad={() => {
            setTimeout(() => {
              setVisible(false);
            }, 500);
          }}
          source={{
            uri: `https://www.chatbase.co/chatbot-iframe/${CHATBASE_KEY}`,
          }}
          onNavigationStateChange={onNavigationState}
          onMessage={event => {
            if (event && event.nativeEvent && event.nativeEvent.data) {
              handleMessage(event.nativeEvent.data);
            }
          }}
          onError={e => console.log(e)}
          // injectedJavaScript={INJECTED_JAVASCRIPT}
        />
      </KeyboardAvoidingView>
      {renderLoading()}
      {/* {renderAlert()} */}
      {/* {renderWarning()} */}
    </View>
  );
};

export default App;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.border,
  },
  keyboardView: {
    flex: 1,
  },
  webview: {
    flex: 1,
    width: scaleSize.screenWidth,
    height: scaleSize.screenHeight - scaleSize(56) - scaleSize.statusBarHeight,
  },
  activityIndicator: {
    position: 'absolute',
    top: scaleSize.screenHeight / 3,
    left: scaleSize.screenWidth / 2 - 12,
  },
  viewAlert: {
    position: 'absolute',
    top: scaleSize(56) + scaleSize.statusBarHeight,
    right: 0,
    left: 0,
    backgroundColor: colors.warning25,
    paddingHorizontal: 16,
    paddingVertical: 16,
  },
  textAlert: {
    textAlign: 'center',
  },
  containerWarning: {
    position: 'absolute',
    left: scaleSize(6),
    right: scaleSize(6),
    bottom: scaleSize(16),
    minHeight: scaleSize(120),
    backgroundColor: colors.white,
    justifyContent: 'center',
  },
  viewWaring: {
    borderWidth: 1,
    borderColor: colors.error300,
    borderRadius: 4,
    padding: scaleSize(16),
    backgroundColor: colors.error25,
    flexDirection: 'row',
  },
  imgLogo: {
    width: 24 * 1.6,
    height: 24,
    marginLeft: scaleSize(16),
  },
  viewLoading: {
    flex: 1,
    backgroundColor: colors.white,
    position: 'absolute',
    bottom: 0,
    right: 0,
    left: 0,
    top: scaleSize(56) + scaleSize.statusBarHeight,
  },
  iconClose: {
    position: 'absolute',
    top: 22,
    right: 20 + 20 + 8 + 8,
    zIndex: 9999,
  },
});
